/* The Eighty-First Trial: the run. Doors, rewards, patrons of heaven and their boons, treasures, cooking, shop, events, merit and story. */
"use strict";
(function(){
const C=NB.combat,R=NB.run={},ROOMS=4;            /* in every kingdom: four fights 0..3, then the demon king */
/* the road west in the order of the book. The numbers are the kingdoms: 6 Flat-Top Mountain, 3 Black Rooster Kingdom, 0 Heaven-Reaching River, 8 the Women's Kingdom, 7 Flower-Fruit Mountain, 1 Flaming Mountains, 2 Little Western Heaven, 4 Silken Web Cave, 5 Lion Camel Ridge */
const BOOK=[6,3,0,8,7,1,2,4,5].filter(r=>NB.foes.kingdoms[r]),ROAD=R.road=BOOK.slice(),legOf=r=>Math.max(0,ROAD.indexOf(r)),LASTLEG=ROAD.length-1;
/* how far along, 0 to 2, for prices, silver and rarity */
const along=()=>S?legOf(S.region)*2/LASTLEG:0;
/* the count: nine kingdoms with nine trials each, four fights with three or four waves and then the king. In the last kingdom the fight before the kings is a single trial, so the kings are the eightieth; the last one is written down when the road is walked */
const KINGS=[1,1,1,1,1,3,2,1,1],WAVES=2,PER=ROOMS*WAVES+1;
/* the first journey goes the way of the book, later ones meet the kingdoms in any order. The ridge with the three kings stays the end. R.fixed: a road for tests */
const shuffleRoad=()=>{const l=BOOK.slice(0,-1);ROAD.splice(0,ROAD.length,...(R.fixed||(NB.save.stats.runs>0?NB.shuffle(l):l)),5)};
R.kingsOf=r=>KINGS[r]||1;
/* wave: the wave of a fight, 1 or 2 */
R.trial=(n,wave)=>{const r=n&&n.region!==undefined?n.region:S?S.region:ROAD[0],l=legOf(r),b=l*PER,end=l===LASTLEG?PER-1:PER;if(!n)return b+1;if(n.type==="boss")return b+end;return b+Math.min(end-1,WAVES*Math.min(ROOMS-1,n.index||0)+Math.max(1,Math.min(WAVES,wave||1)))};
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
/* the basic attack is three blows in a loop, the third one is the strong one. baseN counts them all (listen, p2.js). lightEnd and heavyEnd are the names the heroes use: the third basic blow, and any attack of the right button */
let baseN=0;const formOf=e=>e.ability&&e.ability.form||"",lightEnd=e=>{if(slotOf(e)!==0)return false;const f=formOf(e);return f?f.length===3:baseN%3===0},heavyEnd=e=>slotOf(e)===1;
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
const hit=(b,t,amt,school,o)=>t&&t.alive&&NB.hero?C.damage(NB.hero,t,amt,Object.assign({school,kind:"boon",tags:{boon:b.id,gave:b}},o)):0;
const echo=(b,t,amt,school)=>t&&t.alive&&NB.hero?C.damage(NB.hero,t,amt,{school,kind:"boon",tags:{boon:b.id,gave:b,raw:Math.max(1,amt)}}):0;
const blast=(b,x,z,r,amt,school,o={})=>{const q=r*area(),was=cur;let n=0;cur=b;for(const t of C.circle("hero",x,z,q)){if(t===o.skip)continue;n++;hit(b,t,amt,school,o.knock?{knock:o.knock,from:{x,z}}:undefined);if(o.on&&t.alive)o.on(t)}cur=was;if(!o.quiet)fx(o.ring?"ring":"explode",x,z,q,{school,dur:.45});return n};
const put=(t,id,o)=>{const s=C.status(t,id,Object.assign({src:NB.hero},o));if(s&&cur&&(s.def.dot||s.def.hot))s.gave=cur;return s};
/* cooldown cut that also respects charges (a charge timer must not be set to exactly 0) */
const cut=(slot,s)=>{const a=NB.hero&&NB.hero.abs[slot];if(a&&a.cdT>0){const t=a.cdT;a.cdT=Math.max(a.charges?.001:0,t-s);sooner(slot,(t-a.cdT)/(a.cdMax||t))}};
const crane=(b,x,z,ang,amt,target)=>C.shoot({src:NB.hero,x,z,ang,speed:13,range:15,r:.3,homing:7,school:"hollow",visual:"spirit",target:target||null,ability:null,onHit(t){hit(b,t,amt,"hollow")}});
/* light one of Q E R that is not lit yet, cold skills first. false: nothing to light */
const light=()=>{const h=NB.hero;if(!h||!C.proc)return false;const l=[2,3,4].filter(s=>h.abs[s]&&!h.abs[s].ult&&!h.abs[s].hold&&!C.lit(h,s));if(!l.length)return false;const cold=l.filter(s=>h.abs[s].cdT>0),s=NB.pick(cold.length?cold:l);C.proc(s);lit0[s]=cur;return true};
/* foes that fall in the same moment: calls f(n,x,z) once, when the row of kills is over */
const together=(b,e,least,f)=>{const q=b.row;if(q&&NB.time-q.t<.2&&NB.time>=q.t){q.n++;q.t=NB.time;return}const r=b.row={t:NB.time,n:1},x=e.ent.x,z=e.ent.z,look=()=>{if(NB.time-r.t<.15){C.after(.1,look);return}if(r.n>=least)as(b,()=>f(r.n,x,z))};C.after(.2,look)};

/* buffs shown in the buff row: the name of the blessing, and what it does */
[["stoked",{name:"Forty-Nine Days",desc:"Deal more damage. Kills raise it, up to 5 times.",glyph:"flame",school:"ember",dur:8,maxStacks:5}],["swing",{name:"Six Answers",desc:"Deal more damage. Switch attacks to raise it, up to 4 times.",glyph:"fist",school:"steel",dur:4,maxStacks:4}],["late",{name:"Time to Spare",desc:"Your next hits are critical.",glyph:"hourglass",school:"hollow",dur:6,maxStacks:3}],
 ["wake",{name:"Another Wave",desc:"Your next hit deals more damage.",glyph:"wave",school:"rime",dur:2}],["tone",{name:"Three Heads",desc:"Deal more damage.",glyph:"crown",school:"steel",dur:8}],["ballast",{name:"Thin Patience",desc:"Deal more damage. Every hit you take raises it, up to 5 times.",glyph:"pig",school:"steel",dur:6,maxStacks:5}],
 ["place",{name:"Never Lose Your Place",desc:"Deal more damage.",glyph:"rope",school:"steel",dur:4}],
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
/* ---- boons. v:{key:[base,step]}: value = base + step * rarity, and every level adds a step again (valuesOf). A normal one at its first level is worth 10 to 15% of the hero's damage or 10% of his health in a fight, every step half of that again.
   hp:"ab" these values are shares of the hero's health, up:"ab" shares of damage that grow with his level, so a gift is worth as much in the last kingdom as in the first (scaled). on:{event(e,v,b)}, tick(dt,v,b), mods(m,v) ---- */
const BOONS=R.catalog={},LIST=[];
const B=(id,patron,name,glyph,v,desc,o={})=>{const d=Object.assign({id,patron,name,glyph,school:PATRONS[patron].school,v,desc,min:0,max:4},o);BOONS[id]=d;LIST.push(d);return d};
const scaled=(d,k,x)=>d.hp&&d.hp.includes(k)?Math.max(.1,Math.round(x*(S&&S.body||NB.hero&&NB.hero.maxHp||280)*10)/10):d.up&&d.up.includes(k)?x*(1+.5*(S&&S.grown||0)):x;
/* a level is worth the same part of the first value for a gift that starts rare as for a normal one */
/* flat damage of a blessing: the heroes strike far more often than when these values were written, and their own skills shall do most of the work */
const GIFT=R.gift={part:.55},wornPart=(d,k)=>!(d.hp&&d.hp.includes(k))&&!(d.up&&d.up.includes(k))&&d.v[k][0]>=20&&d.desc.includes("{"+k+"#}")?GIFT.part:1;
const valuesOf=(d,rarity,level)=>{const o={};for(const k in d.v){const g=wornPart(d,k),a=d.v[k][0]*g,s=d.v[k][1]*g,m=a>0?(a+s*(d.min||0))/a:1;o[k]=scaled(d,k,a+s*rarity+s*m*(level-1))}return o};
const freshen=b=>{b.v=valuesOf(b.def,b.rarity,b.level);b.desc=fill(b.def.desc,b.v)};

/* boons that feed on a bad effect are only offered when something you own, or your class, causes it (nat) */
const src=(nat,l)=>{l.nat=nat;return l};
const burns=src("burn",["litcoal","bellows","offcoals","whitehot","samadhi"]),chills=src("chill",["tidebehind","palaceice","riverice","hightide","hail"]),venoms=src("venom",["bitterkernel","overripe"]);
const wards=["willowdew","mercyedge","tippedvase","neverempty","followingsea","answered"],crits=["shouldercrane","timetospare","weightofyears","smallkindness","checkmate","sixtharm"];
const NATURAL={mage:["burn","chill"],paladin:["chill"],rogue:["venom"],hunter:["chill"]};
/* the fixed second line of every card that uses Struck True */
const TRUE81="Struck True: a lit skill. Free, always critical.";
/* one word for every slow: whatever makes a foe walk slower, and ice */
const slowIds=d=>Object.keys(d).some(i=>{const q=NB.statuses[i];return i==="freeze"||!!(q&&q.mods&&q.mods.speed<1)});
const slowed=t=>t.statuses.some(q=>q.id==="freeze"||!!(q.def.mods&&q.def.mods.speed<1));

/* Guanyin: shields, mercy, light */
B("willowdew","guanyin","Willow Dew","drop",{a:[.12,.06]},"Start every room with {a#} shield.",{hp:"a",on:{roomStart(e,v){C.shield(NB.hero,v.a)}}});
B("mercyedge","guanyin","The Edge of Mercy","sword",{a:[.1,.05],b:[.003,.0015]},"Deal {a%} more damage while you have a shield.\nEach kill gives {b#} shield.",{hp:"b",up:"a",on:{preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)&&NB.hero.shield>0)e.amount*=1+v.a},death(e,v){C.shield(NB.hero,v.b)}}});
B("tippedvase","guanyin","The Vase Tips Over","vial",{a:[650,325],b:[.08,.04]},"When your shield breaks, it hits nearby foes for {a#} damage.\nStart every room with {b#} shield.",{hp:"b",on:{roomStart(e,v){C.shield(NB.hero,v.b)},damage(e,v,b){if(e.tgt===NB.hero&&e.absorbed>0&&NB.hero.shield<=0&&ready(b,1))blast(b,NB.hero.x,NB.hero.z,3.6,v.a,"radiant",{knock:7})}}});
B("smallkindness","guanyin","A Thousand Small Kindnesses","heart",{a:[.006,.003]},"Critical hits heal you for {a#}.",{hp:"a",on:{damage(e,v,b){if(e.crit&&direct(e)&&ready(b,.5))C.heal(NB.hero,NB.hero,v.a,{quiet:true})}}});
B("onehand","guanyin","One Hand of a Thousand","palm",{a:[480,240]},"Every 5 seconds, your next hit also hits the area for {a#} damage.",{on:{damage(e,v,b){if(!direct(e)||!ready(b,5))return;const x=e.tgt.x,z=e.tgt.z;fx("column",x,z,{school:"radiant",dur:.6,r:1.6});C.after(.18,()=>blast(b,x,z,1.9,v.a,"radiant",{ring:true}))}}});
B("onethread","guanyin","Held by One Thread","rope",{a:[.25,.08]},"Below 40% health, take {a%} less damage and deal {a%} more.",{on:{preDamage(e,v){const h=NB.hero;if(h.hp>h.maxHp*.4)return;if(e.tgt===h)e.amount*=1-v.a;else if(e.src===h&&foe(e.tgt))e.amount*=1+v.a}}});
B("neverempty","guanyin","The Vase Is Never Empty","tear",{a:[.25,.1],b:[.12,.06]},"Healing is {a%} stronger.\nHealing at full health becomes shield, up to {b#}.",{hp:"b",mods(m,v){m.heal+=v.a},on:{heal(e,v){if(e.tgt!==NB.hero)return;const o=e.amount-e.real;if(o>=1&&NB.hero.shield<v.b)C.shield(NB.hero,o,v.b)}}});
B("answered","guanyin","Answered at Once","hand",{a:[.025,.0125]},"Struck True skills give {a#} shield.\n"+TRUE81,{hp:"a",on:{procUsed(e,v){const h=NB.hero;C.shield(h,v.a);fx("ring",h.x,h.z,4.5,{school:"radiant",dur:.4})}}});
B("lotusseat","guanyin","A Seat Among Lotuses","lotus",{a:[.06,.025],b:[600,300]},"Your ultimate heals {a%} of your health and hits nearby foes for {b#}.",{min:2,on:{ability(e,v,b){if(!e.a.ult)return;const h=NB.hero;C.heal(h,h,h.maxHp*v.a);C.after(.25,()=>{blast(b,h.x,h.z,7,v.b,"radiant",{ring:true});for(let i=0;i<9;i++){const a=i*NB.TAU/9;fx("burst",h.x+Math.sin(a)*4,1.2,h.z+Math.cos(a)*4,{school:"radiant",n:8,speed:4})}})}}});

/* Ao Guang: cold, current, dashes */
B("tidebehind","aoguang","The Tide Behind You","wave",{a:[500,250]},"Dashing hits foes in your path for {a#} damage and slows them.",{on:{dash(e,v,b){const h=e.h,x=h.x,z=h.z,a=e.a,len=((h.def.dash&&h.def.dash.dist)||4.6)+1;C.after(.14,()=>{for(const t of C.line("hero",x,z,a,len,2.4)){hit(b,t,v.a,"rime");put(t,"chill")}for(let i=1;i<=3;i++)fx("burst",x+Math.sin(a)*len*i/3.4,.4,z+Math.cos(a)*len*i/3.4,{school:"rime",n:7,speed:4,up:2})})}}});
B("palaceice","aoguang","Crystal Palace Ice","shard",{a:[.17,.085]},"Basic attacks slow foes.\nDeal {a%} more damage to slowed foes.",{up:"a",on:{damage(e){if(direct(e)&&slotOf(e)===0&&e.tgt.hp>0)put(e.tgt,"chill")},preDamage(e,v){if(mine(e)&&slowed(e.tgt))e.amount*=1+v.a}}});
B("riverice","aoguang","Thin Ice","star",{a:[400,200]},"Your right button attack slows foes.\nFoes already slowed freeze and take {a#} more damage.",{on:{damage(e,v,b){if(!direct(e)||slotOf(e)!==1||e.tgt.hp<=0)return;const t=e.tgt;if(slowed(t)&&readyOn(b,t,3)){put(t,"freeze",{dur:1.3});hit(b,t,v.a,"rime")}else put(t,"chill",{dur:8})}}});
B("breakup","aoguang","The River Lets Go","nova",{a:[600,300]},"Slowed foes explode when they die: {a#} damage and slow around them.",{needs:[chills],on:{death(e,v,b){const d=e.ent.dying;if(d&&slowIds(d)&&!own(e,b))blast(b,e.ent.x,e.ent.z,2.9,v.a,"rime",{on:t=>put(t,"chill")})}}});
B("followingsea","aoguang","A Following Sea","foot",{a:[.08,.03],b:[.02,.01]},"Move {a%} faster.\nDashing gives {b#} shield, once every 4 seconds.",{hp:"b",mods(m,v){m.speed+=v.a},on:{dash(e,v,b){if(ready(b,4))C.shield(e.h,v.b)}}});
B("rainorder","aoguang","Rain by Written Order","sutra",{a:[.28,.09]},"Q, E and R have a {a%} chance to be ready again at once.",{on:{ability(e,v,b){const s=e.a.slot;if(isSkill(s)&&NB.chance(v.a))C.after(.05,()=>{as(b,()=>cut(s,99));fx("burst",e.h.x,1,e.h.z,{school:"rime",n:12,speed:5})})}}});
B("secondwave","aoguang","Another Wave Behind It","spiral",{a:[1,.5]},"Gain one more dash.\nYour first hit after a dash deals {a%} more damage.",{up:"a",mods(m){m.dashes+=1},on:{dash(e){put(e.h,"wake")},preDamage(e,v){if(direct(e)&&has(NB.hero,"wake"))e.amount*=1+v.a},damage(e){if(direct(e))C.cleanse(NB.hero,"wake")}}});
B("hightide","aoguang","High Tide","fish",{a:[620,310]},"Every 6 seconds, a wave hits nearby foes for {a#} and slows them.",{tick(dt,v,b){const h=NB.hero;if(C.nearest("hero",h.x,h.z,4.5)&&ready(b,6))blast(b,h.x,h.z,4.4,v.a,"rime",{ring:true,knock:9,on:t=>put(t,"chill")})}});
B("hail","aoguang","Hail Out of Season","orb",{a:[420,210]},"Struck True skills hit the area for {a#} and freeze foes.\n"+TRUE81,{on:{damage(e,v,b){if(trueHit(b,e))blast(b,e.tgt.x,e.tgt.z,3,v.a,"rime",{on:t=>{put(t,"freeze",{dur:1});put(t,"chill",{dur:4})}})}}});

/* Taishang Laojun: fire that spreads and goes off */
B("litcoal","laojun","A Coal in Every Fist","flame",{a:[36,18]},"Basic attacks burn foes for {a#} damage a second.",{on:{damage(e,v){if(direct(e)&&slotOf(e)===0&&e.tgt.hp>0)put(e.tgt,"burn",{power:v.a/6})}}});
B("badpill","laojun","A Pill Gone Wrong","bolt",{a:[380,190]},"Burning foes explode for {a#} damage when they die.",{needs:[burns],on:{death(e,v,b){const d=e.ent.dying;if(d&&d.burn&&!own(e,b))blast(b,e.ent.x,e.ent.z,2.8,v.a,"ember",{knock:5})}}});
B("bellows","laojun","Work the Bellows","fan",{a:[.14,.07]},"Your right button attack burns foes.\nDeal {a%} more damage to burning foes.",{up:"a",on:{damage(e){if(direct(e)&&slotOf(e)===1&&e.tgt.hp>0)put(e.tgt,"burn",{stacks:3,power:1.5})},preDamage(e,v){if(mine(e)&&has(e.tgt,"burn"))e.amount*=1+v.a}}});
B("furnacebrick","laojun","A Brick From the Furnace","anvil",{a:[180,90]},"Your right button attack sets the ground on fire for 3 seconds: {a#} damage a second.",{on:{damage(e,v,b){if(!direct(e)||slotOf(e)!==1||!ready(b,1.4))return;const am=v.a/2;C.zone({src:NB.hero,x:e.tgt.x,z:e.tgt.z,r:2.1*area(),dur:3,every:.5,delay:.2,school:"ember",visual:"fire",onTick(l){for(const t of l)hit(b,t,am,"ember")}})}}});
B("offcoals","laojun","Off the Coals","foot",{a:[300,150]},"Dashing drops a bomb that deals {a#} damage and burns foes.",{on:{dash(e,v,b){const x=e.h.x,z=e.h.z;fx("burst",x,.4,z,{school:"ember",n:5,speed:2});C.after(.5,()=>blast(b,x,z,2.5,v.a,"ember",{knock:5,on:t=>put(t,"burn",{stacks:2,power:1.2})}))}}});
B("fortynine","laojun","Forty-Nine Days","pot",{a:[.025,.0125]},"Each kill gives {a%} more damage for 8 seconds, up to 5 times.",{up:"a",on:{death(){put(NB.hero,"stoked")},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)){const n=stacks(NB.hero,"stoked");if(n)e.amount*=1+v.a*n}}}});
B("whitehot","laojun","White Hot","hammer",{a:[.2,.1],b:[24,12]},"Fire and burns deal {a%} more damage.\nCritical hits burn foes for {b#} a second.",{up:"a",mods(m,v){m.school.ember=(m.school.ember||1)+v.a},on:{damage(e,v){if(e.crit&&direct(e)&&e.tgt.hp>0)put(e.tgt,"burn",{power:v.b/6})}}});
B("samadhi","laojun","Fire That Water Feeds","sun",{a:[450,225]},"Struck True skills hit the area for {a#} and burn foes.\n"+TRUE81,{on:{damage(e,v,b){if(trueHit(b,e))blast(b,e.tgt.x,e.tgt.z,3,v.a,"ember",{knock:5,on:t=>put(t,"burn",{stacks:3,power:1.3})})}}});
B("lidoff","laojun","Lid Off the Furnace","gourd",{a:[700,350]},"Burn a foe 5 times and it explodes for {a#} damage.",{min:2,needs:[burns],on:{status(e,v,b){if(e.s.id!=="burn"||!foe(e.tgt)||e.s.stacks<5||!readyOn(b,e.tgt,1))return;const t=e.tgt;C.after(.06,()=>{if(!t.alive)return;C.cleanse(t,"burn");blast(b,t.x,t.z,3.1,v.a,"ember",{knock:6})})}}});

/* The Queen Mother of the West: bitter stones, roots, a good table */
B("bitterkernel","queen","Bitter Kernel","vial",{a:[28,14]},"Basic attacks poison foes for {a#} damage a second.",{school:"venom",on:{damage(e,v){if(direct(e)&&slotOf(e)===0&&e.tgt.hp>0)put(e.tgt,"venom",{power:v.a/4})}}});
B("oldroots","queen","Roots of the Old Trees","roots",{a:[380,190]},"Q, E and R root foes and deal {a#} more damage.",{on:{damage(e,v,b){if(direct(e)&&isSkill(slotOf(e))&&e.tgt.hp>0&&readyOn(b,e.tgt,4)){put(e.tgt,"root",{dur:1.2});hit(b,e.tgt,v.a,"verdant")}}}});
B("windfall","queen","Windfall","orb",{a:[170,85]},"Poisoned foes burst when they die: {a#} damage and poison around them.",{school:"venom",needs:[venoms],on:{death(e,v,b){const d=e.ent.dying;if(d&&d.venom&&!own(e,b))blast(b,e.ent.x,e.ent.z,3,v.a,"venom",{on:t=>put(t,"venom",{stacks:3,power:1.3})})}}});
B("attable","queen","A Place at the Table","bowl",{a:[.05,.025],b:[.1,.05]},"Gain {b#} max health.\nHeal {a#} after every fight.",{hp:"ab",maxHp:v=>v.b,on:{roomClear(e,v){if(isFight(e.node))C.heal(NB.hero,NB.hero,v.a)}}});
B("orchardwall","queen","The Orchard Wall","trap",{a:[950,475]},"When a foe hits you, thorns deal {a#} around you and root foes.",{on:{damage(e,v,b){if(e.tgt===NB.hero&&e.src&&foe(e.src)&&ready(b,1.2))blast(b,NB.hero.x,NB.hero.z,3,v.a,"verdant",{ring:true,on:t=>put(t,"root",{dur:1})})}}});
B("overripe","queen","Overripe","drop",{a:[.16,.08]},"Your right button attack poisons foes.\nDeal {a%} more damage to poisoned foes.",{up:"a",school:"venom",on:{damage(e){if(direct(e)&&slotOf(e)===1&&e.tgt.hp>0)put(e.tgt,"venom",{stacks:3,power:1.5})},preDamage(e,v){if(mine(e)&&has(e.tgt,"venom"))e.amount*=1+v.a}}});
B("fruitwasps","queen","Wasps in the Fruit","leaf",{a:[240,120]},"A wasp stings the nearest foe for {a#} damage every 1.4 seconds.",{school:"venom",tick(dt,v,b){const h=NB.hero,t=C.nearest("hero",h.x,h.z,9);if(t&&ready(b,1.4))C.shoot({src:h,x:h.x,z:h.z,ang:NB.ang(h,t),speed:15,range:14,r:.28,homing:6,target:t,school:"venom",visual:"spore",onHit(q){hit(b,q,v.a,"venom")}})}});
B("firstbite","queen","First Bite","peach",{a:[.035,.0175]},"Struck True skills heal {a#} and root nearby foes.\n"+TRUE81,{hp:"a",on:{damage(e,v,b){if(!trueHit(b,e))return;C.heal(NB.hero,NB.hero,v.a);for(const t of C.circle("hero",e.tgt.x,e.tgt.z,2.8*area()))put(t,"root",{dur:1.5});fx("ring",e.tgt.x,e.tgt.z,2.8,{school:"verdant",dur:.4})}}});
B("sixthousand","queen","Ripe After Six Thousand Years","leaf",{a:[.004,.002],b:[.35,.1]},"Each kill heals {a#} and takes {b} seconds off Q, E and R.",{hp:"a",min:2,on:{death(e,v){C.heal(NB.hero,NB.hero,v.a,{quiet:true});for(let s=2;s<5;s++)cut(s,v.b)}}});

/* Li Jing and what his son left at home: rhythm, rings, heavy hands */
B("ringback","nezha","The Ring Comes Back","chain",{a:[105,52]},"Basic attacks hit two more foes for {a#}.",{on:{damage(e,v,b){if(!direct(e)||slotOf(e)!==0||!ready(b,.12))return;const done=[e.tgt];let p=e.tgt;for(let i=0;i<2;i++){const t=C.nearest("hero",p.x,p.z,6,done);if(!t)break;fx("beam",p.x,1.1,p.z,t.x,1.1,t.z,{school:"steel",w:.12,dur:.18});hit(b,t,v.a,"steel");done.push(t);p=t}}}});
B("firetipped","nezha","The Fire-Tipped Spear","sword",{a:[.5,.25]},"Your right button attack deals {a%} more damage and stuns foes.",{up:"a",mods(m,v){m.slot[1]+=v.a},on:{damage(e,v,b){if(direct(e)&&slotOf(e)===1&&e.tgt.hp>0&&readyOn(b,e.tgt,3)){put(e.tgt,"stun",{dur:.5});fx("burst",e.tgt.x,1.4,e.tgt.z,{school:"steel",n:8,speed:5})}}}});
B("lotusbones","nezha","Lotus Bones","shield",{a:[18,9],b:[340,170]},"Gain {a} armour.\nFoes that hit you take {b#} damage.",{mods(m,v){m.armor+=v.a},on:{damage(e,v,b){if(e.tgt===NB.hero&&e.src&&foe(e.src)&&ready(b,.3))hit(b,e.src,v.b,"steel")}}});
B("loud","nezha","Loud for His Size","drum",{a:[.6,.3]},"Your ultimate charges {a%} faster.",{on:{damage(e,v){if(mine(e))charge(e.dealt/toll(e.tgt)*v.a)}}});
B("redsash","nezha","The Red Sash","wave",{a:[500,250]},"Q, E and R also hit all foes near you for {a#} damage.",{on:{ability(e,v,b){if(isSkill(e.a.slot)&&ready(b,.7))blast(b,e.h.x,e.h.z,3.4,v.a,"steel",{ring:true,knock:4})}}});
B("sixanswers","nezha","Six Arms, Six Answers","fist",{a:[.028,.014]},"Each time you switch attacks, deal {a%} more damage, up to 4 times.",{up:"a",on:{ability(e,v,b){if(b.last!==e.a.slot)put(e.h,"swing");b.last=e.a.slot},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)){const n=stacks(NB.hero,"swing");if(n)e.amount*=1+v.a*n}}}});
B("instep","nezha","In Step","drum",{a:[.14,.07]},"Chain skills without a pause: each gives {a%} more damage, up to 4 times.",{up:"a",on:{beat(e){if(e.gap<.4){put(e.h,"instep");fx("ring",e.h.x,e.h.z,1.3,{school:"steel",dur:.25})}},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)){const n=stacks(NB.hero,"instep");if(n)e.amount*=1+v.a*n}}}});
B("andagain","nezha","And Again","twinblade",{a:[.36,.18]},"Your right button attack hits again for {a%} of its damage.",{on:{damage(e,v,b){if(!direct(e)||slotOf(e)!==1)return;const t=e.tgt,am=e.dealt*v.a;C.after(.28,()=>{echo(b,t,am,"steel");fx("ring",t.x,t.z,1.2,{school:"steel",dur:.3})})}}});
B("threeinarow","nezha","Three in a Row","crown",{a:[240,120]},"Three critical hits in a row deal {a#} damage around the target.",{on:{damage(e,v,b){if(!direct(e))return;if(!e.crit){b.n=0;return}b.n=(b.n||0)+1;if(b.n>=3){b.n=0;blast(b,e.tgt.x,e.tgt.z,3.4,v.a,"steel",{ring:true,knock:6})}}}});
B("sixtharm","nezha","The Sixth Arm","hand",{a:[15,-1]},"A critical hit makes Q, E or R Struck True.\nAt most once every {a} seconds.\n"+TRUE81,{on:{damage(e,v,b){if(e.crit&&direct(e)&&!e.struckTrue&&!((b.cd&&b.cd.t||0)>NB.time)&&light())ready(b,v.a)}}});
B("threeheads","nezha","Three Heads Are Better","crown",{a:[.2,.1]},"Your ultimate stuns all foes and makes Q, E and R ready again.\nDeal {a%} more damage for 8 seconds.",{up:"a",min:2,on:{ability(e){if(!e.a.ult)return;const h=e.h;put(h,"tone");for(let s=2;s<5;s++)cut(s,99);for(const t of C.foesOf("hero"))put(t,"stun",{dur:1.5});fx("ring",h.x,h.z,9,{school:"steel",dur:.7})},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)&&has(NB.hero,"tone"))e.amount*=1+v.a}}});

/* The Star of Longevity: critical hits, cranes, age */
B("cranefeathers","longevity","Crane Feathers","wing",{a:[130,65]},"Dashing sends out three cranes for {a#} damage each.",{on:{dash(e,v,b){for(let i=-1;i<2;i++)crane(b,e.h.x,e.h.z,e.a+Math.PI+i*.7,v.a)}}});
B("shouldercrane","longevity","A Crane on the Shoulder","eye",{a:[.06,.03],b:[90,45]},"Gain {a%} critical chance.\nCritical hits send out a crane for {b#} damage.",{mods(m,v){m.crit+=v.a},on:{damage(e,v,b){if(e.crit&&direct(e)&&ready(b,.35))crane(b,NB.hero.x,NB.hero.z,NB.rand(NB.TAU),v.b)}}});
B("timetospare","longevity","Time to Spare","hourglass",{a:[1.2,.6]},"After a perfect dodge or a strike back your next 3 hits are critical, with {a%} more damage.",{up:"a",on:{perfect(){put(NB.hero,"late",{stacks:3})},strikeBack(){put(NB.hero,"late",{stacks:3})},preDamage(e,v){if(direct(e)&&has(NB.hero,"late")){e.forceCrit=true;e.amount*=1+v.a}},damage(e){if(direct(e)){const s=has(NB.hero,"late");if(s&&--s.stacks<=0)C.cleanse(NB.hero,"late")}}}});
B("greybynoon","longevity","Grey Before Noon","skull",{a:[65,32]},"Your right button attack curses foes for {a#} damage a second.",{on:{damage(e,v){if(direct(e)&&slotOf(e)===1&&e.tgt.hp>0)put(e.tgt,"blight",{power:v.a/7})}}});
B("elders","longevity","Respect for the Elderly","mask",{a:[1200,600]},"When a foe hits you, nearby foes take {a#} damage and run away.\nOnce every 4 seconds.",{on:{damage(e,v,b){if(e.tgt===NB.hero&&e.src&&foe(e.src)&&ready(b,4))blast(b,NB.hero.x,NB.hero.z,3.8,v.a,"hollow",{ring:true,on:t=>put(t,"fear",{dur:1.6})})}}});
B("checkmate","longevity","Checkmate","crown",{a:[.35,.05]},"Critical hits kill foes below {a%} health.\nElites and bosses take 50% more damage instead.",{on:{damage(e,v,b){const t=e.tgt;if(!e.crit||!direct(e)||t.hp<=0||t.hp>t.maxHp*v.a)return;if(t.boss||t.elite)echo(b,t,e.dealt*.5,"hollow");else{echo(b,t,(t.hp+t.shield)*1.2+5,"hollow");fx("burst",t.x,1.2,t.z,{school:"hollow",n:14,speed:5})}}}});
B("weightofyears","longevity","The Weight of Years","moon",{a:[.2,.1]},"Critical hits deal {a%} more damage.",{mods(m,v){m.critMul+=v.a*2}});
B("longgame","longevity","The Long Game","eye",{a:[.07,.035]},"Keep hitting the same foe: {a%} more damage each second, up to 8 times.",{up:"a",on:{damage(e,v,b){if(direct(e)&&!NB.lock)b.last=e.tgt},preDamage(e,v,b){if(mine(e)&&b.t===e.tgt)e.amount*=1+v.a*Math.min(8,b.s||0)}},tick(dt,v,b){const t=NB.lock||b.last;if(!t||!t.alive){b.t=null;return}if(b.t!==t){b.t=t;b.s=0}else b.s+=dt}});
B("onemove","longevity","One More Move","rune",{a:[1.5,.5]},"Struck True skills take {a} seconds off Q, E and R.\n"+TRUE81,{on:{procUsed(e,v){for(let s=2;s<5;s++)cut(s,v.a)}}});
B("flock","longevity","The Flock Comes Home","butterfly",{a:[220,110]},"A critical kill calls cranes around you for 5 seconds: {a#} damage a second.",{min:2,on:{death(e,v,b){const h=NB.hero;if(!e.ev||!e.ev.crit||e.ev.src!==h||own(e,b))return;if(b.z&&b.z.t<b.z.dur){b.z.t=0;return}const am=v.a/2;b.z=C.zone({src:h,follow:h,x:h.x,z:h.z,r:3.2*area(),dur:5,every:.5,school:"hollow",visual:"storm",onTick(l){for(const t of l)hit(b,t,am,"hollow")}})}}});

/* the loop of the fight: lit skills, perfect dodges, broken armour, foes that fall together, rows of criticals, shots sent back */
B("doorsofcloud","aoguang","Up the Waterspout","cloud",{a:[.4,.2]},"Your right button attack throws foes into the air.\nFoes in the air take {a%} more damage.",{up:"a",on:{damage(e,v,b){if(direct(e)&&slotOf(e)===1&&e.tgt.hp>0&&readyOn(b,e.tgt,2))C.lift(e.tgt,1.6,.62)},preDamage(e,v){if(mine(e)&&e.tgt.air)e.amount*=1+v.a}}});
B("stiritin","laojun","Stir It In","hammer",{a:[.45,.22]},"Struck True skills deal {a%} more damage.\n"+TRUE81,{up:"a",on:{preDamage(e,v){if(e.struckTrue&&direct(e))e.amount*=1+v.a}}});
B("crackedkiln","laojun","A Crack in the Kiln","mountain",{a:[700,350]},"Kill 3 foes at once or break a foe's armour, and the ground cracks open.\nIt deals {a#} damage around that place.",{on:{
  death(e,v,b){if(!own(e,b))together(b,e,3,(n,x,z)=>crackOpen(b,x,z,v.a))},break(e,v,b){crackOpen(b,e.ent.x,e.ent.z,v.a)}}});
const crackOpen=(b,x,z,am)=>{if(!ready(b,1.5))return;blast(b,x,z,4,am,"ember",{knock:6});fx("ground",x,z,3,{school:"ember",dur:1.4})};
B("fourthstep","nezha","One, Two, Three, Four","staff",{a:[1.4,.7],b:[.3,.15]},"Every fourth basic attack deals {a%} more damage and takes {b} seconds off Q, E and R.",{up:"a",on:{preDamage(e,v){if(direct(e)&&slotOf(e)===0&&baseN%4===0)e.amount*=1+v.a},damage(e,v,b){if(direct(e)&&slotOf(e)===0&&baseN%4===0&&ready(b,.5))for(let s=2;s<5;s++)cut(s,v.b)}}});
B("loseplace","nezha","Never Lose Your Place","rope",{a:[2,1],b:[.16,.08]},"Skills stay lit {a} seconds longer.\nUse one, and deal {b%} more damage for 4 seconds.",{up:"b",on:{proc(e,v){const q=e.h.lits&&e.h.lits[e.slot];if(q){q.t+=v.a;q.dur+=v.a}},procUsed(e){put(e.h,"place")},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)&&has(NB.hero,"place"))e.amount*=1+v.b}}});
B("returnpost","guanyin","Return to Sender","arrow",{a:[420,210]},"Shots you hit back split in two.\nThe second one hits another foe for {a#}.",{near:true,on:{deflect(e,v,b){const p=e.p,h=e.h,t=C.nearest("hero",h.x,h.z,14,e.to?[e.to]:[])||e.to;if(!t)return;C.shoot({src:h,x:p.x,z:p.z,ang:NB.ang(p,t),speed:22,range:20,r:.32,homing:8,target:t,school:"radiant",visual:p.visual||"orb",onHit(q){hit(b,q,v.a,"radiant",{knock:4});put(q,"stun",{dur:.6})}})}}});
B("longstreak","longevity","A Long Run of Luck","star",{a:[1.5,.5],b:[170,85]},"You have {a} seconds longer for the next critical hit in a row.\nFrom the third one on, each also deals {b#} around the foe.",{mods(m,v){if(C.CHAIN)C.CHAIN.time=CHAIN0+v.a},on:{critChain(e,v,b){if(e.n>2)C.after(.12,()=>blast(b,e.x,e.z,3.2,v.b,"hollow",{ring:true,knock:4}))}}});
B("secretkept","queen","A Secret, Well Kept","ledger",{a:[8,4],b:[.03,.015]},"A perfect dodge or a strike back charges your ultimate by {a}% and heals you for {b#}.",{hp:"b",on:{perfect(e,v,b){keepSecret(v,b)},strikeBack(e,v,b){keepSecret(v,b)}}});
const keepSecret=(v,b)=>{if(!ready(b,1.5))return;charge(v.a);C.heal(NB.hero,NB.hero,v.b)};

/* favours between two patrons: only offered when both halves are owned */
B("scald","pact","The Kettle Sings","smoke",{a:[260,110]},"Foes that are burning and slowed take {a#} damage every second.",{school:"ember",min:3,needs:[burns,chills],tick(dt,v,b){if(!ready(b,.25))return;for(const t of C.foesOf("hero"))if(has(t,"burn")&&slowed(t)&&readyOn(b,t,1)){hit(b,t,v.a,"ember");fx("burst",t.x,1,t.z,{school:"gale",n:10,speed:3,up:4})}}});
B("brandy","pact","Peach Brandy","gourd",{a:[75,30]},"Burn a foe with 3 poison and it explodes for {a#} per poison.",{school:"venom",min:3,needs:[burns,venoms],on:{status(e,v,b){if(e.s.id!=="burn"&&e.s.id!=="venom"||!foe(e.tgt)||!has(e.tgt,"burn")||stacks(e.tgt,"venom")<3||!readyOn(b,e.tgt,2))return;const t=e.tgt;C.after(.1,()=>{const n=stacks(t,"venom");if(!t.alive||!n)return;C.cleanse(t,"venom");blast(b,t.x,t.z,2.8,v.a*n,"venom",{knock:4})})}}});
B("patience","pact","Two Kinds of Patience","beads",{a:[.07,.02],b:[.003,.001]},"While you have a shield, gain {a%} critical chance.\nCritical hits give {b#} shield.",{hp:"b",school:"radiant",min:3,needs:[wards,crits],on:{preDamage(e,v){if(e.src===NB.hero&&NB.hero.shield>0)e.critChance=(e.critChance||0)+v.a},damage(e,v,b){if(e.crit&&direct(e)&&ready(b,.3))C.shield(NB.hero,v.b)}}});
B("oldquarrel","pact","An Old Quarrel, Settled","fish",{a:[500,250]},"Your ultimate freezes all foes for 2 seconds and deals {a#} damage.",{school:"rime",min:3,needs:[chills,["loud","threeheads","redsash","ringback","firetipped","instep"]],on:{ability(e,v,b){if(!e.a.ult)return;const h=e.h;C.after(.3,()=>blast(b,h.x,h.z,10,v.a,"rime",{ring:true,on:t=>{put(t,"freeze",{dur:2});put(t,"chill",{dur:5})}}))}}});
B("corkandwillow","pact","Cork and Willow","gourd",{a:[.25,.08]},"Gaining shield charges your ultimate.\nDeal {a%} more damage while your ultimate is ready.",{up:"a",school:"radiant",min:3,needs:[wards,["loud","threeheads","redsash","sixanswers","lotusbones","instep"]],on:{shield(e){if(e.tgt===NB.hero)charge(e.amount*.4)},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)&&NB.hero.toll>=100)e.amount*=1+v.a}}});
B("longdinner","pact","A Very Long Dinner","bowl",{a:[.25,.1]},"Foes that are cursed and poisoned take {a%} more damage and deal less.",{up:"a",school:"hollow",min:3,needs:[["greybynoon"],venoms],on:{status(e){if((e.s.id==="blight"||e.s.id==="venom")&&foe(e.tgt)&&has(e.tgt,"blight")&&has(e.tgt,"venom"))put(e.tgt,"weaken")},preDamage(e,v){if(mine(e)&&has(e.tgt,"blight")&&has(e.tgt,"venom"))e.amount*=1+v.a}}});

/* two gifts from the old life for every hero */
const O=(cls,id,name,glyph,school,v,desc,o)=>B(id,"oath",name,glyph,v,desc,Object.assign({cls,school,min:1},o));
O("monk","everyhair","Every Hair a Monkey","monkey","spirit",{a:[1.2,.6]},"Every third basic attack hits again for {a%} of its damage.",{on:{damage(e,v,b){if(!direct(e)||!lightEnd(e))return;const t=e.tgt,am=e.dealt*v.a;C.after(.2,()=>{echo(b,t,am,"spirit");fx("burst",t.x,1.3,t.z,{school:"spirit",n:9,speed:5})})}}});
O("monk","furnaceeyes","Eyes From the Furnace","eye","ember",{a:[.12,.06]},"Your first hit on each foe is critical.\nDeal {a%} more damage to elites and bosses.",{up:"a",on:{preDamage(e,v,b){if(direct(e)&&readyOn(b,e.tgt,999))e.forceCrit=true;if(mine(e)&&(e.tgt.boss||e.tgt.elite))e.amount*=1+v.a}}});
O("warrior","roomforone","Room for One More","pig","steel",{a:[.07,.035]},"All attacks except the basic one deal {a%} more for each foe near the target.",{up:"a",on:{preDamage(e,v){const s=slotOf(e);if(e.src===NB.hero&&foe(e.tgt)&&s>0&&s<5)e.amount*=1+v.a*Math.min(5,C.circle("hero",e.tgt.x,e.tgt.z,3.4).length)}}});
O("warrior","thinpatience","Thick Hide, Thin Patience","rake","steel",{a:[.08,.04]},"When you are hit, deal {a%} more damage for 6 seconds.\nAdds up to 5 times.",{up:"a",on:{damage(e){if(e.tgt===NB.hero&&e.src&&foe(e.src))put(NB.hero,"ballast")},preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)){const n=stacks(NB.hero,"ballast");if(n)e.amount*=1+v.a*n}}}});
O("paladin","curtainfalls","The Curtain Comes Down","door","radiant",{a:[450,225]},"When your shield is hit, foes near you take {a#} damage.",{on:{damage(e,v,b){if(e.tgt!==NB.hero||!e.absorbed||!e.src||!foe(e.src)||!ready(b,.3))return;blast(b,NB.hero.x,NB.hero.z,2.8,v.a,"radiant",{ring:true})}}});
O("paladin","moononsand","Moon on the Sand","moon","rime",{a:[180,90],b:[.008,.004]},"Kills leave a pool that deals {a#} damage a second.\nStand in it to heal {b#} a second.",{hp:"b",on:{death(e,v,b){if(!ready(b,2.2))return;const x=e.ent.x,z=e.ent.z,am=v.a/2,own=NB.hero.vars.pools;const w=C.zone({src:NB.hero,x,z,r:2.6*area(),dur:5,every:.5,school:"rime",visual:"light",onTick(l,q){for(const t of l)hit(b,t,am,"rime");const h=NB.hero;if(h&&Math.hypot(h.x-q.x,h.z-q.z)<q.r&&ready(b,.95,"m"))as(b,()=>C.heal(h,h,v.b,{quiet:true}))}});if(own&&w)own.push(w)}}});
O("priest","kindword","A Kind Word, Firmly","hand","radiant",{a:[16,8]},"When you heal, the nearest foe takes {a} times as much damage.",{on:{heal(e,v,b){if(e.src!==NB.hero||e.amount<1)return;b.sum=(b.sum||0)+e.amount;if(b.sum<5)return;const t=C.nearest("hero",NB.hero.x,NB.hero.z,10);if(!t||C.sees&&!C.sees(t))return;const a=b.sum*v.a;b.sum=0;hit(b,t,a,"radiant");fx("beam",e.tgt.x,1.4,e.tgt.z,t.x,1.1,t.z,{school:"radiant",w:.14,dur:.22})}}});
O("priest","morningchant","The Morning Chant","sutra","spirit",{a:[.02,.01],b:[.018,.009]},"Q, E and R slowly heal you for {a#} and give {b#} shield.",{hp:"ab",on:{ability(e,v){if(!isSkill(e.a.slot))return;put(e.h,"regen",{dur:4,power:v.a/20});C.shield(e.h,v.b)}}});
O("mage","betweenwaves","Between the Waves","leaf","ember",{a:[45,22]},"Every third basic attack sends out three burning leaves for {a#} damage each.",{on:{damage(e,v,b){if(!direct(e)||!lightEnd(e)||!ready(b,.5))return;const t=e.tgt;for(let i=-1;i<2;i++)C.shoot({src:NB.hero,x:t.x,z:t.z,ang:NB.hero.face+i*.9,speed:15,range:10,r:.28,homing:5,hits:[t],school:"ember",visual:"shard",onHit(q){hit(b,q,v.a,"ember")}})}}});
O("mage","firewindrain","Fire, Then Wind, Then Rain","fan","gale",{a:[110,55]},"Changing element (Fire, Water, Wind, Jade) deals {a#} more damage.",{on:{damage(e,v,b){if(!direct(e))return;const t=e.tgt,l=t.lastSchool;t.lastSchool=e.school;if(l&&l!==e.school&&t.hp>0&&readyOn(b,t,.5)){hit(b,t,v.a,"glass");fx("burst",t.x,1.2,t.z,{school:"glass",n:10,speed:6})}}}});
O("rogue","thirdbody","The Third Body","mask","hollow",{a:[.3,.1],b:[900,450]},"Once per region, survive death with {a%} of your health.\nThe body you leave behind bursts for {b#} damage.",{on:{lethal(l,v,b){if(l.prevent||b.used===S.region+1)return;b.used=S.region+1;l.prevent=true;const h=NB.hero,x=h.x,z=h.z;h.hp=Math.round(h.maxHp*v.a);C.cleanse(h);C.after(.05,()=>{blast(b,x,z,4,v.b,"hollow",{knock:8});put(h,"veil",{dur:2.5})});NB.slowmo(.35,.6);banner("Wrong Body","That one was only a skeleton. You have others.")}}});
O("rogue","loosepin","A Loose Hairpin","bone","steel",{a:[190,95]},"Critical hits throw a pin at another foe for {a#} damage.",{on:{damage(e,v,b){if(!e.crit||!direct(e)||!ready(b,.25))return;const h=NB.hero,t=C.nearest("hero",h.x,h.z,10,[e.tgt])||e.tgt;C.shoot({src:h,x:h.x,z:h.z,ang:NB.ang(h,t),speed:20,range:14,r:.28,homing:6,target:t,school:"steel",visual:"knife",onHit(q){hit(b,q,v.a,"steel")}})}}});
O("hunter","longlook","A Good Long Look","eye","steel",{a:[.25,.125]},"Deal {a%} more damage to foes far away from you.",{up:"a",on:{preDamage(e,v){if(e.src===NB.hero&&foe(e.tgt)&&NB.dist(NB.hero,e.tgt)>6)e.amount*=1+v.a}}});
O("hunter","gooddog","Good Dog","hound","verdant",{a:[.8,.4]},"Your hound deals {a%} more damage.\nThe foe nearest to you takes 20% more damage.",{mods(m,v){m.minion+=v.a},tick(dt,v,b){const h=NB.hero,t=C.nearest("hero",h.x,h.z,10);if(t&&(!C.sees||C.sees(t))&&ready(b,1)){if(!has(t,"mark"))fx("burst",t.x,.7,t.z,{school:"verdant",n:8,speed:4});put(t,"mark",{dur:2})}},on:{damage(e,v,b){if(mine(e)&&has(e.tgt,"mark"))credit(b,"dmg",e.dealt/6)}}});
O("warlock","smallprint","The Small Print","ledger","hollow",{a:[.1,.05]},"Deal {a%} more damage for each bad effect on the foe.",{up:"a",on:{preDamage(e,v){if(mine(e)){const n=ails(e.tgt);if(n)e.amount*=1+v.a*n}}}});
O("warlock","strangersyears","Years From Strangers","brush","hollow",{a:[.0045,.0022],b:[260,130]},"Each kill heals you for {a#}.\nAt full health it hits the nearest foe for {b#}.",{hp:"a",on:{death(e,v,b){const h=NB.hero;if(own(e,b))return;if(h.hp<h.maxHp-1){C.heal(h,h,v.a,{quiet:true});return}const t=C.nearest("hero",e.ent.x,e.ent.z,8);if(t&&(!C.sees||C.sees(t))){fx("beam",e.ent.x,1,e.ent.z,t.x,1.1,t.z,{school:"hollow",w:.16,dur:.25});hit(b,t,v.b,"hollow")}}}});

function own(e,b){return!!(e.ev&&e.ev.tags&&e.ev.tags.boon===b.id)}
function isFight(n){return!!n&&(n.type==="fight"||n.type==="elite"||n.type==="boss")}
/* ---- gifts from the book of goals. goal: the line of the book (p3v.js) that has to be done before this gift turns up on the road ---- */
[["prayer",{name:"Both Hands Together",desc:"Your next right button attack deals more damage.",glyph:"palm",school:"radiant",dur:8}],["chinup",{name:"Chin Up",desc:"Deal more damage.",glyph:"fist",school:"steel",dur:6}],["secondw",{name:"An Old Man's Second Wind",desc:"Attack faster.",glyph:"wind",school:"hollow",dur:5,mods:{haste:1.25}}]
].forEach(([i,d])=>NB.defStatus(i,Object.assign({harmful:false},d)));
const held=t=>C.stunned(t)||C.flag(t,"root")||!!t.air||has(t,"freeze"),freezes=src("freeze",["riverice","hail","oldquarrel"]);NATURAL.mage.push("freeze");
NB.on("shatter",e=>{if(e.tgt)e.tgt.shatT=NB.time});
const GG=(goal,id,patron,name,glyph,v,desc,o)=>B(id,patron,name,glyph,v,desc,Object.assign({goal},o));

GG("unhurt","catchbasket","guanyin","A Basket for Goldfish","fish",{a:[.06,.03]},"The first blow of every fight misses you and gives {a#} shield.",{hp:"a",on:{roomStart(e,v,b){b.n=1},preDamage(e,v,b){if(b.n===0||e.tgt!==NB.hero||!e.src||!foe(e.src)||e.kind==="dot"||!(e.amount>0))return;b.n=0;e.cancel=true;const h=NB.hero;C.shield(h,v.a);fx("ring",h.x,h.z,1.7,{school:"radiant",dur:.4});fx("burst",h.x,1.2,h.z,{school:"radiant",n:14,speed:5});sfx("block")}}});
GG("all13","bothhands","guanyin","Both Hands Together","palm",{a:[1,.5]},"After you gain a shield, your next right button attack deals {a%} more damage.",{up:"a",needs:[wards],on:{shield(e){if(e.tgt===NB.hero&&e.amount>0&&!has(NB.hero,"prayer"))put(NB.hero,"prayer")},preDamage(e,v,b){if(!direct(e)||slotOf(e)!==1)return;const h=NB.hero;
  /* one such attack may hit many foes: all of them feel it */
  if(has(h,"prayer")){C.cleanse(h,"prayer");b.till=NB.time+.3}if(NB.time<(b.till||0)&&(b.till||0)-NB.time<1)e.amount*=1+v.a}}});

GG("deflect","seatakes","aoguang","The Sea Takes It Back","spiral",{a:[180,90]},"Q, E and R leave a whirlpool for 3 seconds. It pulls and slows foes and deals {a#} damage a second.",{on:{ability(e,v,b){if(!isSkill(e.a.slot)||!ready(b,2.5))return;const h=e.h,t=C.nearest("hero",h.x,h.z,8),at=t||h,am=v.a/2;
  C.after(.15,()=>C.zone({src:NB.hero,x:at.x,z:at.z,r:2.9*area(),dur:3,every:.5,delay:.1,school:"rime",visual:"moonwater",onTick(l,q){fx("slash",q.x,q.z,(q.t||0)*5,{school:"rime",len:q.r*.9,arc:4.4,y:.3,dir:1});for(const t of l){hit(b,t,am,"rime");if(!t.alive)continue;put(t,"chill",{dur:2});if(!t.boss&&!t.fixed){const a=Math.atan2(q.x-t.x,q.z-t.z),k=Math.min(5,Math.hypot(q.x-t.x,q.z-t.z)*2.6)/Math.max(1,t.mass||1);t.kx+=Math.sin(a)*k;t.kz+=Math.cos(a)*k}}}}))}}});
GG("shop","icestairs","aoguang","Mind the Ice","shard",{a:[1200,600]},"Your right button attack shatters frozen foes: {a#} damage to all foes around them.",{needs:[freezes],on:{damage(e,v,b){const t=e.tgt;if(!direct(e)||slotOf(e)!==1)return;const s=C.has(t,"freeze");/* the blow of the mage has already broken her ice; not the ice that this very blow has made */if(s?s.dur-s.t<.25:t.shatT!==NB.time)return;C.cleanse(t,"freeze");blast(b,t.x,t.z,3.2,v.a,"rime",{knock:7});fx("ring",t.x,t.z,3.2*area(),{school:"rime",dur:.35});sfx("glassBreak")}}});

GG("road","oxfire","laojun","The Ox Left the Door Open","bull",{a:[600,300]},"After your ultimate, fire walks with you for 8 seconds: {a#} damage a second.",{on:{ability(e,v,b){if(!e.a.ult)return;const am=v.a/2;C.zone({src:NB.hero,follow:NB.hero,x:e.h.x,z:e.h.z,r:3.1*area(),dur:8,every:.5,delay:.2,school:"ember",visual:"fire",onTick(l){for(const t of l)hit(b,t,am,"ember")}})}}});
GG("heaven","fusefire","laojun","Do Not Shake the Flask","vial",{a:[220,110]},"When a skill lights up, fire bursts around the foe next to you.\nIt deals {a#} damage and burns foes.",{on:{proc(e,v,b){const h=e.h,t=C.nearest("hero",h.x,h.z,10);if(t&&ready(b,1.5))blast(b,t.x,t.z,3,v.a,"ember",{on:q=>put(q,"burn",{stacks:2})})}}});burns.push("fusefire");

GG("king1","extrachair","queen","An Extra Chair","peach",{a:[.018,.009]},"Below half health, basic attacks heal you for {a#}.",{hp:"a",on:{damage(e,v,b){const h=NB.hero;if(direct(e)&&slotOf(e)===0&&h.hp<h.maxHp*.5&&ready(b,.5))C.heal(h,h,v.a,{quiet:true})}}});
GG("vow5","nobodyleaves","queen","Nobody Leaves the Table","rope",{a:[.3,.15]},"Deal {a%} more damage to foes who cannot move: stunned, rooted, frozen or in the air.",{up:"a",on:{preDamage(e,v){if(mine(e)&&held(e.tgt))e.amount*=1+v.a}}});

GG("king12","pagodadrop","nezha","The Pagoda Comes Down","pagoda",{a:[450,225]},"Every 8 seconds a pagoda lands on the strongest foe near you: {a#} damage around it, and a stun.",{tick(dt,v,b){const h=NB.hero;if((b.cd&&b.cd.t||0)>NB.time)return;const l=C.circle("hero",h.x,h.z,11).filter(t=>!t.untargetable);if(!l.length||!ready(b,8))return;const t=l.reduce((p,q)=>q.hp>p.hp?q:p);fx("column",t.x,t.z,{school:"radiant",dur:.7,r:1.7});
  C.after(.4,()=>{blast(b,t.x,t.z,2.9,v.a,"steel",{ring:true,knock:4,on:q=>put(q,"stun",{dur:1.1})});fx("explode",t.x,t.z,2.2,{school:"radiant",dur:.4});sfx("slam",{vol:.7})})}});
GG("interrupt","chinup","nezha","Chin Up","fist",{a:[.2,.1]},"Interrupt a foe, break its armour or strike back: deal {a%} more damage for 6 seconds.",{up:"a",on:{interrupt(e){if(foe(e.ent))put(NB.hero,"chinup")},break(){put(NB.hero,"chinup")},strikeBack(){put(NB.hero,"chinup")},deflect(){put(NB.hero,"chinup")},preDamage(e,v){if(mine(e)&&has(NB.hero,"chinup"))e.amount*=1+v.a}}});

GG("crits","secondwind","longevity","An Old Man's Second Wind","wind",{a:[5,2]},"Three critical hits in a row: attack 25% faster for {a} seconds.",{on:{damage(e,v,b){if(!direct(e))return;if(slotOf(e)<2&&has(NB.hero,"secondw"))credit(b,"dmg",e.dealt*.2);if(!e.crit){b.n=0;return}b.n=(b.n||0)+1;if(b.n>=3){b.n=0;const h=NB.hero;put(h,"secondw",{dur:v.a});fx("ring",h.x,h.z,1.6,{school:"hollow",dur:.3})}}}});
GG("vow3","habit","longevity","Luck Is a Habit","coin",{a:[.08,.04]},"Every hit that is not critical adds {a%} critical chance, until one is.",{on:{preDamage(e,v,b){if(direct(e)&&b.n)e.critChance=(e.critChance||0)+Math.min(.5,b.n*v.a)},damage(e,v,b){if(direct(e))b.n=e.crit?0:(b.n||0)+1}}});
/* ---- the short side of a card: one line, the button it changes, and what it goes with ----
   id:[at, gives, wants, line]. at: L basic attack, H right button, K the skills Q E R, U ultimate, D dash and perfect dodge, C critical hits, T Struck True, S shield, X kills, O when hit, W by itself, R every room, A always.
   A blessing defined elsewhere may bring its own line as short:[at,gives,wants,line].
   gives and wants are the threads between blessings: one that gives "slow" goes with one that wants "slow" */
const SHORT={
 willowdew:["R","shield","","{a#} shield in every room"],mercyedge:["S","shield","shield,kill","+{a%} damage with a shield"],tippedvase:["S","shield","shield","A broken shield hits for {a#}"],
 smallkindness:["C","heal","crit","Critical hits heal {a#}"],onehand:["W","","","Every 5 seconds: {a#} around the foe"],onethread:["A","","","Below 40% health: {a%} stronger and tougher"],
 neverempty:["A","shield","heal","Healing is {a%} stronger"],answered:["T","shield","true","Struck True gives {a#} shield"],lotusseat:["U","heal","ult","Ultimate heals {a%} and hits for {b#}"],returnpost:["A","","","Shots you hit back split in two"],
 tidebehind:["D","slow","dash","Dash hits for {a#} and slows"],palaceice:["L","slow","slow","Basic attacks slow, +{a%} to slowed foes"],riverice:["H","slow,freeze","slow","Slows foes, then freezes them"],breakup:["X","slow","slow,kill","Slowed foes explode for {a#}"],
 followingsea:["D","shield","dash","+{a%} speed, dash gives {b#} shield"],rainorder:["K","","","{a%} chance: skill ready again"],secondwave:["D","dash","dash","One more dash, then +{a%} on the first hit"],hightide:["W","slow","","A wave every 6 seconds: {a#} and slow"],
 hail:["T","freeze,slow","true","Struck True freezes the area"],doorsofcloud:["H","air","air","Throws foes up, +{a%} to foes in the air"],
 litcoal:["L","burn","","Basic attacks burn: {a#} a second"],badpill:["X","","burn,kill","Burning foes explode for {a#}"],bellows:["H","burn","burn","Burns foes, +{a%} to burning foes"],furnacebrick:["H","fire","","Leaves fire: {a#} a second"],
 offcoals:["D","burn","dash","Dash drops a bomb for {a#}"],fortynine:["X","","kill","Each kill: +{a%} damage, up to 5 times"],whitehot:["C","burn","burn,fire,crit","Fire +{a%}, critical hits burn"],samadhi:["T","burn","true","Struck True burns the area"],
 lidoff:["A","","burn","5 burns on a foe: {a#} explosion"],stiritin:["T","","true","Struck True skills deal +{a%}"],crackedkiln:["X","","kill","3 kills at once or broken armour: {a#} blast"],
 bitterkernel:["L","poison","","Basic attacks poison: {a#} a second"],oldroots:["K","root","","Skills root foes, +{a#} damage"],windfall:["X","poison","poison,kill","Poisoned foes burst for {a#}"],attable:["A","heal","","+{b#} health, heal {a#} after a fight"],
 orchardwall:["O","root","","When hit: thorns for {a#} and roots"],overripe:["H","poison","poison","Poisons foes, +{a%} to poisoned foes"],fruitwasps:["W","","","A wasp stings for {a#}"],firstbite:["T","heal,root","true","Struck True heals {a#} and roots"],
 sixthousand:["X","heal","kill","Kills heal {a#} and speed up skills"],secretkept:["D","ult,heal","dash","Perfect dodge, strike back: heal {b#}, ultimate charge"],
 ringback:["L","","","Basic attacks hit two more foes for {a#}"],firetipped:["H","stun","","Stuns foes, +{a%} damage"],lotusbones:["O","","","+{a} armour, thorns for {b#}"],loud:["U","ult","","Ultimate charges {a%} faster"],
 redsash:["K","","","Skills also hit around you for {a#}"],sixanswers:["A","","","Switch attacks: +{a%} each, up to 4 times"],instep:["K","","","Skill after skill: +{a%} each, up to 4 times"],andagain:["H","","","Hits again for {a%}"],
 threeinarow:["C","","crit","3 critical hits in a row: {a#} blast"],sixtharm:["C","true","crit","A critical hit lights a skill, every {a} seconds"],threeheads:["U","stun","ult","Ultimate stuns all, skills ready again"],fourthstep:["L","","","Every fourth basic attack: +{a%}, skills sooner"],loseplace:["T","","true","Use a lit skill: +{b%} damage for 4 seconds"],
 cranefeathers:["D","","dash","Dash sends 3 cranes, {a#} each"],shouldercrane:["C","crit","crit","+{a%} critical chance, cranes for {b#}"],timetospare:["D","crit","dash","Perfect dodge, strike back: 3 critical hits, +{a%}"],greybynoon:["H","curse","","Curses foes: {a#} a second"],
 elders:["O","","","When hit: {a#} around you, foes run"],checkmate:["C","","crit","Critical hits kill foes below {a%} health"],weightofyears:["C","","crit","Critical hits deal +{a%}"],longgame:["A","","","Same foe: +{a%} more each second"],
 onemove:["T","","true","Struck True: skills {a} seconds sooner"],flock:["C","","crit,kill","A critical kill calls cranes: {a#} a second"],longstreak:["C","","crit","{a} seconds longer for critical rows"],
 scald:["A","","burn,slow","Burning and slowed: {a#} every second"],brandy:["A","","burn,poison","Fire on 3 poison: {a#} for each"],patience:["S","crit,shield","shield,crit","With a shield: +{a%} critical chance"],oldquarrel:["U","freeze","ult","Ultimate freezes all, {a#} damage"],
 corkandwillow:["S","ult","shield","Shields charge the ultimate"],longdinner:["A","","curse,poison","Cursed and poisoned: +{a%} damage"],
 everyhair:["L","","","Every third basic attack hits again for {a%}"],furnaceeyes:["C","crit","","First hit on a foe is critical"],roomforone:["H","","","Not for basic attacks: +{a%} for each foe near the target"],thinpatience:["O","","","When hit: +{a%} damage, up to 5 times"],
 curtainfalls:["S","","shield","Shield hit: {a#} around you"],moononsand:["X","heal","kill","Kills leave a pool: {a#}, and it heals you"],kindword:["A","","heal","Healing strikes a foe {a} times as hard"],morningchant:["K","heal,shield","","Skills heal {a#}, shield {b#}"],
 betweenwaves:["L","","","Every third basic attack: 3 leaves, {a#} each"],firewindrain:["K","","","Change element: +{a#} damage"],thirdbody:["A","","","Survive death once per region"],loosepin:["C","","crit","Critical hits throw a pin for {a#}"],
 longlook:["A","","","+{a%} to foes far away"],gooddog:["A","","","Your hound deals +{a%}"],smallprint:["A","","burn,slow,poison,curse,root","+{a%} for each bad effect on a foe"],strangersyears:["X","heal","kill","Each kill heals {a#}"],
 stormseason:["A","","","Runes come back {a%} faster"],wordgetsaround:["A","","","Plague +{a%}, one more foe"],fullrollcall:["A","","","One more drum soldier"],signedreceipt:["A","heal,shield","heal","Paid Back heals +{a%}, shield {b#}"],
 heavierthanitlooks:["H","","","Right button attack with a rune: +{a%}"],oneforeachrune:["A","","","Each rune throws a bolt for {a#}"],ninetyninehats:["A","","","Each soldier: {a%} less damage taken"],
 secondstring:["A","","","{a%} more pearls"],saltwater:["A","heal","","Pearls heal {a#} more, splash for {b#}"],theoneheburned:["A","","","Every sixth pearl burns for {a#}"],lampstayslit:["L","","","Eyes Like Lanterns: basic attacks +{a%}"],
 dizzyonpurpose:["A","","","Both Moons Out: +{a%}, Fury back"],undertow:["A","","","Diving in leaves a whirl: {a#}, three times"],nostablefits:["U","","","A dragon for {a} seconds longer"],oldhabit:["A","","","Rush: +{a%}, Fury back"],
 shortfuse:["K","","","Held skills grow {a%} faster"],lidon:["A","","","Steam fills {a%} faster"],whistling:["K","","","Full Steam: free skill +{a%}"],hehasthree:["W","","","The ring twice as often, +{a#}"],
 neverinthebath:["A","","burn","Fire meets water: {a#} burst"],bodyoflotus:["A","heal","","Mind the Flower heals {a#} per foe"],tiedinabow:["O","shield","","When hit: {a#} shield"],
 springcleaning:["A","","","First attack after a change: +{a%}"],bothlamps:["A","","","Gardener: sun and moon +{a%}"],nottheonlyjar:["H","shield","","Bear: right button attack with Honey +{a%}"],countingteeth:["A","","","Wolf: bite +{a%} per point"],
 visitorswelcome:["A","","","Bushes burst for {a#}"],thegateisopen:["A","","","Every change: leaves for {a#}"],secondsupper:["A","","","Full bite: {a#} around the foe"],
 fullservice:["A","","","Tablets +{a%}, and stand longer"],theywerepassingby:["W","","","Deer and goat come more often, +{a%}"],looseclapper:["A","","","{a%} chance: a rain bell rings twice"],tellyourfriends:["A","","","Pass It On: 2 more foes"],
 boiledtwice:["A","","","Boiling Oil bursts again for {a#}"],honestrain:["A","slow,heal","","Rain tablet heals +{a%} and slows"],grandopening:["A","","","New tablet: all of them strike for {a#}"],
 he_sleeve:["A","","","Lights come from {a%} farther"],he_orbit:["W","","","{n} peaches circle you, {a#} each"],he_twenty:["A","","","Every 20th hit: thunder for {a#}"],he_elbow:["A","","","Attacks reach {a%} farther"],
 he_bell:["W","","","A bell every 5 seconds: {a#} around you"],he_wheels:["D","fire","dash","Dash leaves fire: {a#} a second"],he_manners:["A","","","+{a%} for each foe near you"],he_star:["W","","","A star every 7 seconds: {a#}"],
 he_pestle:["X","heal","kill","Every {n} foes: heal {a%}"],he_skin:["A","","","Small foes hurt you {a%} less"],he_round:["L","","","Every fourth attack: {a#} all around"],he_echo:["X","","kill","Every 6th foe bursts for {a#}"],
 /* from the book of goals */
 catchbasket:["R","shield","","First blow of a fight misses, {a#} shield"],bothhands:["H","","shield","After a shield: +{a%}"],seatakes:["K","slow","","Skills leave a whirlpool: {a#} a second"],icestairs:["H","","freeze","Shatters frozen foes: {a#}"],
 oxfire:["U","fire","ult","After the ultimate, fire walks with you: {a#}"],fusefire:["T","burn","true","A skill lights up: {a#} blast, burns"],extrachair:["L","heal","","Below half health: basic attacks heal {a#}"],nobodyleaves:["A","","stun,root,freeze,air","+{a%} to foes who cannot move"],
 pagodadrop:["W","stun","","Every 8 seconds a pagoda: {a#} and stun"],chinup:["A","","","Interrupt, strike back, break armour: +{a%}"],secondwind:["C","","crit","3 critical hits in a row: attack 25% faster"],habit:["C","crit","","No critical hit yet: +{a%} chance each hit"],
 exercise:["A","","","+{a%} damage per fight won, up to {b%}"],loudnames:["A","","","+{a%} to elites and demon kings"],soupstain:["R","heal","","Every won fight heals {a%}"],littlebells:["D","stun","dash","Perfect dodge, strike back: {a#} and stun around you"],
 halfmooncake:["U","ult","ult","After the ultimate, {a%} of the next is ready"],introduction:["T","true","","Every {a} seconds: Struck True"],
 /* powers of gear */
 lastword:["L","","","Every third basic attack hits again for {a%}"],fromabove:["A","","","+{a%} to foes above 80% health"],thunderloan:["C","","crit","Critical hits jump for {a#}"],courtesy:["H","ult","kill","A kill gives {a} silver, ultimate charge"],
 shortsermon:["K","heal","kill","Kills with skills heal {a#}"],answersname:["C","","crit","Critical hits echo for {a%}"],notyet:["O","shield","","Below 30% health: {a#} shield"],warmlining:["W","fire","","{a#} a second to foes close to you"],
 emptyskin:["D","shield","dash","Dash gives {a#} shield"],nursery:["A","heal","","5 seconds unhurt: heal {a#} a second"],hedgehog:["O","","","Thorns for {a#}"],rudeword:["A","","","Interrupts and broken armour: {a#}, skills sooner"],
 earlybird:["R","","","First 10 seconds of a room: +{a%}"],borrowedlotus:["U","heal,shield","ult","Ultimate heals {a#}, same shield"],papercrane:["K","","","Skills send a crane for {a#}"],spareear:["X","","kill","{a%} chance on a kill: skills ready"]};
const shortOf=d=>d.short||SHORT[d.id],threads=s=>s?s.split(","):[],meets=(a,b)=>a.some(x=>b.includes(x));
/* the card of a blessing: line (filled), at, with (names you already have that pull on the same thread), opens (a pact that this one makes possible) */
function brief(d,v,w){
  const q=shortOf(d);if(!q)return{};const g=threads(q[1]),n=threads(q[2]),have=[];
  if(S){const near=(id,o)=>{const p=shortOf(BOONS[id]||{id});if(!p||id===d.id)return;const G=threads(p[1]),W=threads(p[2]);if(meets(g,W)||meets(n,G))have.push(Object.assign(o,{m:n.find(x=>G.includes(x))}))};
    for(const b of S.boons)near(b.id,{name:b.name,icon:b.icon});for(const k in S.gear){const t=S.gear[k];if(t&&t.special&&!POWER[k].includes(d))near(t.special.id,{name:t.name,icon:t.icon})}}
  /* a line about one named skill of the hero shows that skill's button */
  const at=atOf(d);
  let opens="";if(S&&d.patron!=="pact"){const born=l=>!!l.nat&&(NATURAL[S.classId]||[]).includes(l.nat),now=x=>x===d.id||S.boons.some(b=>b.id===x),was=x=>S.boons.some(b=>b.id===x);
    const p=LIST.find(p=>p.patron==="pact"&&p.needs&&!was(p.id)&&p.needs.every(l=>l.some(now)||born(l))&&!p.needs.every(l=>l.some(was)||born(l)));if(p)opens=p.name}
  /* two names: better for two different things than twice for the same */
  const h1=have[0];return{short:fill(q[3],v,w),at,with:h1?[h1,have.find(x=>x!==h1&&x.m!==h1.m)||have[1]].filter(Boolean):[],opens};
}
function atOf(d){let at=(shortOf(d)||[""])[0];const h=NB.hero;if(h&&h.abs&&d.patron==="oath")h.abs.forEach((a,i)=>{if(a&&a.name&&i>1&&(d.desc||"").includes(a.name))at="k"+i});return at}
/* what already works on the same button: blessings, and powers of the gear you keep (slot: the place the new thing would take). A blessing of Q, E and R works on each of the three */
const oneOf=(a,b)=>a==="K"&&/^k[234]$/.test(b),sameButton=R.sameButton=(at,slot)=>{if(!S)return[];const on=q=>q&&(q===at||oneOf(q,at)||oneOf(at,q)),o=S.boons.filter(b=>on(atOf(b.def)));for(const k in S.gear){const t=S.gear[k];if(k!==slot&&t&&t.special&&on(atOf(t.special)))o.push(t)}return o.map(b=>({name:b.name,icon:b.icon}))};

/* ---- hooks: one dispatcher per event, only boons, treasures and dishes that listen are called ---- */
const EV=["preDamage","damage","dash","death","ability","dodge","status","heal","shield","roomStart","roomClear","interrupt","proc","procUsed","lethal","beat","form","deflect","perfect","strikeBack","break","critChain","landed"];
let depth=0;
/* ---- what every blessing did on this journey, kept on the blessing itself: did={dmg,heal,ward}. cur: the one whose effect is running, lit0: for each slot the one that lit the skill, litBy: the one behind the lit skill that is running */
let cur=null,lit0=[],litBy=null;
const credit=(b,k,n)=>{if(b&&n>0){const d=b.did||(b.did={dmg:0,heal:0,ward:0});d[k]+=n}};
/* skills that are ready sooner and an ultimate that is full sooner count as that part of an average use of this hero. Not every second saved is used: 60% */
const useOf=s=>{const u=S&&S.use&&S.use[s];return u&&u.n?u.d/u.n:0},sooner=(s,part)=>{if(cur)credit(cur,"dmg",useOf(s)*part*.6)};
const charge=n=>{const h=NB.hero,t=h.toll;C.charge(n);credit(cur,"dmg",useOf(5)*(h.toll-t)/100)};
/* what happens later (timers, pools) still belongs to the blessing */
const as=(b,f)=>{const was=cur;cur=b;try{f()}finally{cur=was}};
/* the numbers a blessing adds to the hero: the difference it makes to an empty sheet */
function sheetOf(b){const m=C.baseMods(),o=C.baseMods(),d={slot:[],school:{}};b.def.mods(m,b.v);for(const k of["dmg","crit","critMul","armor","heal","minion","dot","haste","cdr"])d[k]=m[k]-o[k];for(let i=0;i<9;i++)d.slot[i]=m.slot[i]-o.slot[i];for(const k in m.school)d.school[k]=m.school[k]-1;return d}
function tally(e){
  const t=e.tgt,h=NB.hero,by=e.tags&&e.tags.gave,all=e.dealt+(e.absorbed||0);
  if(t===h){if(e.who)for(let i=0;i<e.who.length;i+=2)credit(e.who[i],"ward",all*e.who[i+1]);for(const p of S.sheets)if(p.d.armor)credit(p.b,"ward",all*p.d.armor/(100+h.mods.armor-p.d.armor));return}
  if(!foe(t)||!e.src||e.src.team!=="hero"||!(e.dealt>0))return;
  const s=slotOf(e),F=e.full||e.sum||1,n=e.dealt;let plus=0,b=by;
  if(e.kind==="boon"||e.kind==="dot"){if(!b&&e.kind==="dot"){const q=t.statuses.find(q=>q.gave&&q.def.school===e.school);if(q)b=q.gave}}
  else if(s>1&&s<6&&S.use[s])S.use[s].d+=n;
  if(!(e.tags&&e.tags.raw)){
    if(e.who)for(let i=0;i<e.who.length;i+=2){const p=e.who[i+1]/F;plus+=p;credit(e.who[i],"dmg",n*p)}
    const lucky=e.crit&&e.critMul>1?n*(1-1/e.critMul):0;
    if(lucky&&e.luck)for(let i=0;i<e.luck.length;i+=2)credit(e.luck[i],"dmg",lucky*Math.min(1,e.luck[i+1]));
    for(const p of S.sheets){const d=p.d,k=(d.dmg+(s>=0?d.slot[s]||0:0)+(d.school[e.school]||0)+(e.kind==="dot"?d.dot:0)+(e.src.minion?d.minion:0))/F;let q=k;plus+=k;
      if(lucky)q+=(d.critMul/e.critMul)+(d.crit?d.crit/Math.max(d.crit,e.critChance||1)*(1-1/e.critMul):0);if(d.haste&&(s===0||s===1))q+=d.haste/h.mods.haste;if(d.cdr&&s>1&&s<6)q+=.6*d.cdr/(1-h.mods.cdr+d.cdr);if(q)credit(p.b,"dmg",n*q)}
    if(e.struckTrue&&litBy)credit(litBy,"dmg",n)}
  if(b)credit(b,"dmg",n*Math.max(0,1-plus));
}
/* for the pages: share of all damage, healing, and what shields and armour kept away */
R.did=b=>{const d=b&&b.did,a=S&&S.dealt||0;return d?{dmg:a?Math.min(1,d.dmg/a):0,heal:Math.round(d.heal),ward:Math.round(d.ward)}:{dmg:0,heal:0,ward:0}};
/* the blessings that did most: a hundredth of the damage weighs as much as a hundredth of the hero's health in every fight */
R.best=n=>{const h=(NB.hero&&NB.hero.maxHp||280)*Math.max(1,S?S.won:1),w=b=>{const d=R.did(b);return d.dmg+(d.heal+d.ward)/h};return S?S.boons.filter(b=>w(b)>.004).sort((x,y)=>w(y)-w(x)).slice(0,n||99):[]};
function buildHooks(){
  const H={tick:[]};for(const k of EV)H[k]=[];
  const add=b=>{if(b.def.tick)H.tick.push(b);if(b.def.on)for(const k in b.def.on)H[k].push(b)};
  for(const b of S.boons)add(b);for(const k in S.gear){const g=S.gear[k];if(g&&g.power)add(g.power)}
  if(S.dish)add(S.dish);for(const l of S.lessons)add(l);
  S.sheets=[];for(const b of S.boons.concat(S.dish||[]))if(b.def.mods)S.sheets.push({b,d:sheetOf(b)});
  S.hooks=H;
}
function fire(k,e,only){
  if(!S||S.ended||!NB.hero||!NB.hero.alive||depth>10)return;
  const l=S.hooks[k];if(!l.length)return;depth++;const was=cur;
  try{for(let i=0;i<l.length;i++){const b=l[i];if(only&&!only.test(b.def.id))continue;cur=b;try{b.def.on[k](e,b.v,b)}catch(x){NB.fail(x,"effect "+b.id+" "+k)}}}finally{depth--;cur=was}
}
let coinT=0;
function gold(n,at){if(!S)return;const g=n*(S.goldMul||1)+(S.frac||0),w=Math.floor(g);S.frac=g-w;if(w<=0)return;S.gold+=w;if(NB.time>coinT||coinT-NB.time>1){coinT=NB.time+.12;sfx("coin",{vol:.5})}NB.emit("gold",{n:w,total:S.gold,at:at||NB.hero})}
function listen(){
  NB.runOn("preDamage",e=>{if(e.tags&&e.tags.raw){e.amount=e.tags.raw;e.critChance=0;return}
    const own=!!e.src&&e.src.team==="hero"&&e.amount>0;if(!own&&e.tgt!==NB.hero){fire("preDamage",e);return}
    /* blessings add up with each other and with every other bonus (e.sum), so the hero grows in a straight line */
    const l=S&&!S.ended&&NB.hero&&NB.hero.alive?S.hooks.preDamage:[],a0=e.amount;let more=0,less=1,who=null,luck=null;const was=cur;
    for(let i=0;i<l.length;i++){const b=l[i],f0=e.forceCrit,c0=e.critChance||0;if(own)e.amount=a0;const a1=e.amount;cur=b;try{b.def.on.preDamage(e,b.v,b)}catch(x){NB.fail(x,"effect "+b.id+" preDamage")}cur=was;if(e.cancel){if(!own)credit(b,"ward",a1);return}const r=a1?e.amount/a1:1;
      if(!own){if(r<1&&r>0)(who||(who=[])).push(b,1/r-1);continue}
      if(r>1){more+=r-1;(who||(who=[])).push(b,r-1)}else less*=r;
      if(e.forceCrit&&!f0)(luck||(luck=[])).push(b,1-c0);else if((e.critChance||0)>c0)(luck||(luck=[])).push(b,(e.critChance-c0)/e.critChance)}
    e.who=who;e.luck=luck;if(!own)return;e.full=(e.sum||1)+more;
    e.amount=a0*less*(1+more/(e.sum||1))});
  NB.runOn("damage",e=>{
    const t=e.tgt;if(t.hp<=0&&foe(t)){const d={};for(const s of t.statuses)d[s.id]=s.stacks;t.dying=d}
    if(t===NB.hero&&e.dealt>0)S.clean=false;if(t===NB.hero&&e.src)S.hurtBy={name:e.src.name,boss:!!e.src.boss};
    if(e.src&&e.src.team==="hero")S.dealt+=e.dealt;
    tally(e);
    fire("damage",e)});
  NB.runOn("death",e=>{
    const t=e.ent;if(!foe(t)||S.ended)return;S.kills++;
    if(t.boss){gold(42+8*along(),t)}else if(t.elite)gold(8+along(),t);else if(!NB.game||NB.game.state!=="boss"){gold(NB.rand(.7,1.3)+.1*along(),t);if(!S.heaven&&NB.chance(.02))forage(wild(),1,t)}
    if(t.elite&&!t.boss)S.elites++;fire("death",e)});
  NB.runOn("lethal",l=>{
    const h=NB.hero;if(l.prevent||!S||S.ended)return;fire("lethal",l);if(l.prevent||S.lives<=0)return;
    S.lives--;l.prevent=true;h.hp=Math.round(h.maxHp*S.lifeHp);standUp(h);
    banner("Not Today","You get up again."+(S.lives?" You can do it once more.":""))});
  NB.runOn("roomClear",e=>{
    const n=e.node,h=NB.hero;if(!n||!h)return;S.depth++;S.rooms++;
    /* every fallen king lifts the hero by one level: a few big steps that can be felt, not many small ones */
    if(n.type==="boss"&&!n.last){const was=R.might();S.step++;R.recalc();NB.emit("grown",{h,level:S.step+1,was,now:R.might()})}
    if(isFight(n)){
      gold(n.type==="boss"?0:4,h);S.won++;if(n.type==="boss")S.kings.push(S.region);
      const m=vig("supper");if(m)C.heal(h,h,h.maxHp*.06*m);
      if(n.type==="boss"&&!n.last)C.heal(null,h,h.maxHp*.2);
      harvest(n,h);bookRoom(n);
    }
    fire("roomClear",e);if(isFight(n))dishDown();noteRoad()});
  NB.runOn("heal",e=>{const h=NB.hero;if(e.tgt!==h||!(e.real>0))return;let b=cur;if(!b&&!e.quiet&&!e.ability){const q=has(h,"regen");if(q&&q.gave)b=q.gave}credit(b,"heal",e.real);for(const p of S.sheets)if(p.d.heal)credit(p.b,"heal",e.real*p.d.heal/h.mods.heal)});
  NB.runOn("shield",e=>{if(e.tgt===NB.hero)credit(cur,"ward",e.real??e.amount)});
  NB.runOn("ability",e=>{const u=S.use[e.a.slot];if(u)u.n++});
  lit0=[];litBy=null;NB.runOn("proc",e=>{if(!e.again)lit0[e.slot]=null});NB.runOn("procUsed",e=>{const s=e.a.slot;litBy=lit0[s]||null;lit0[s]=null});
  /* basic blows are counted when the swing starts, so the blow itself knows its number */
  baseN=0;NB.runOn("form",e=>{if(e.a.slot===0)baseN++});NB.runOn("ability",e=>{if(e.a.slot===0&&!e.a.form)baseN++});
  for(const k of["dash","ability","dodge","status","heal","shield","roomStart","interrupt","proc","procUsed","form","deflect","perfect","strikeBack","break","critChain","landed"])NB.runOn(k,e=>fire(k,e));
  /* DEFT perfect dodges, strikes back and broken elites together give one build point, once in a journey */
  const deft=()=>{if(S.ended||S.heaven)return;if(++S.deft===DEFT&&!S.found){S.found=1;NB.emit("buildPoint",{n:1})}};
  NB.runOn("perfect",deft);NB.runOn("strikeBack",deft);NB.runOn("break",e=>{if(foe(e.ent))deft()});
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
  for(const b of S.hooks.tick){cur=b;try{b.def.tick(dt,b.v,b)}catch(x){NB.fail(x,"boon tick "+b.id)}}cur=null;
},55);
/* the beat: a skill that starts within a moment of the beat coming back is "in step". gap = seconds since it came back */
let beat0=0,beatEnd=-9;
NB.system("run beat",()=>{
  const h=NB.hero;if(!S||S.ended||!h)return;const b=h.beat||0;
  if(b>beat0+.05)fire("beat",{h,gap:beat0>0?0:NB.time-beatEnd});else if(b<=0&&beat0>0)beatEnd=NB.time;beat0=b;
},54);
const banner=(a,b)=>{try{NB.ui.banner(a,b||"",{})}catch(x){NB.fail(x,"run banner")}};

/* level of a shared node of the build (p3b.js) on this journey */
const vig=id=>{const l=S&&S.lessons&&S.lessons.find(q=>q.id===id);return l?l.level:0};
/* "Gain 5% x." and "Gain 9% x." -> "Gain 5% \u2192 9% x."; texts that differ in more than numbers give the new one */
const NUMS=/\d[\d,]*(?:\.\d+)?%?/g;
const nowNext=(a,b)=>{if(!a||a===b)return b;const x=a.match(NUMS)||[],y=b.match(NUMS)||[];if(x.length!==y.length||a.replace(NUMS,"#")!==b.replace(NUMS,"#"))return b;let i=0;return b.replace(NUMS,m=>{const o=x[i++];return o===m?m:o+" \u2192 "+m})};
/* ---- what stays between journeys ---- */
const grow=()=>{const b={deaths:0,lessons:{},owed:0,offer:null,last:[],news:[],level:0,open:0,road:null,cut:0},g=NB.save.growth=NB.save.growth||{};for(const k in b)if(g[k]===undefined)g[k]=b[k];return g};
const skillOf=(cls,id)=>{const d=NB.classes[cls],a=d&&d.abilities.find(q=>q.id===id);return a?a.name:"This skill"};
const cutId=(id,s)=>{const h=NB.hero,i=h?h.abs.findIndex(a=>a.id===id):-1;if(i>=0)cut(i,s)};
/* blows carry their combo in the id: "ro_heavy:HHH" */
const abId=e=>e.ability&&e.ability.id&&e.ability.id.split(":")[0];
const lessonV=(d,l)=>{const o={};for(const k in d.v)o[k]=Math.round((d.v[k][0]+d.v[k][1]*(l-1))*1000)/1000;return o};
const knows=id=>S?S.lessons.find(l=>l.id===id):null;
/* what is new since the last journey; read once at the start of the next one */
R.news=()=>{const g=grow(),n=g.news.slice();g.news=[];if(n.length)NB.persist();return n};

/* ---- trial levels: a win opens the next one. Factors per level, on top of each other ---- */
const LEVELS={max:6,hp:1.15,dmg:1.15,speed:1.06,elite:1.4};
const levelInfo=n=>({n,hp:Math.pow(LEVELS.hp,n),dmg:Math.pow(LEVELS.dmg,n),speed:Math.pow(LEVELS.speed,n),elite:Math.pow(LEVELS.elite,n),name:"Trial level "+n,
  text:n?"Foes: +"+Math.round((Math.pow(LEVELS.hp,n)-1)*100)+"% health and damage, faster, more elites.":"The road as it is."});
R.levels={max:LEVELS.max,info:levelInfo,open:()=>Math.min(LEVELS.max,grow().open),get:()=>NB.clamp(grow().level|0,0,R.levels.open()),set(n){grow().level=NB.clamp(n|0,0,R.levels.open());NB.persist();return R.levels.get()}};
/* for the other modules */
R.growth=()=>{const g=grow();return{deaths:g.deaths,level:S&&!S.ended?S.level:R.levels.get(),open:R.levels.open(),owed:g.owed}};
/* called right after setHard(n), which sets a fresh NB.difficulty for every room (p2h.js, agent fight). The four fields are multiplied
   in place; one that is missing stays missing. Level 0 touches none of them */
function levelUp(){
  const D=NB.difficulty;if(!D)return;const i=levelInfo(S.level||0);D.level=i.n;if(!i.n)return;
  for(const[k,f]of[["foeHp",i.hp],["foeDmg",i.dmg],["foeSpeed",i.speed],["eliteChance",i.elite]])if(typeof D[k]==="number")D[k]*=f;
  if(D.eliteChance>.9)D.eliteChance=.9;
}

/* what the hero can do right now: his health, one basic blow (light) and one attack of the right button (heavy), no critical, taken from the text and the sum of his bonuses */
R.might=()=>{const h=NB.hero,m=h.mods,F=C.formsOf(h),blow=s=>{const q=F&&F.moves&&!(h.abs[s]&&h.abs[s].plain)&&F.moves[s?"H":"L"]||h.abs[s];if(!q)return 0;
  const n=(String(q.desc||"").match(/\d+(?:\.\d+)?(?!\d|\.\d|%| (?:steps?|foes?|seconds?|times)\b)/g)||[]).map(Number),k=q.school||h.abs[s]&&h.abs[s].school;return Math.max(0,...n)*(m.dmg+(m.slot[s]||1)-1+(m.school[k]||1)-1)};
  return{light:blow(0),heavy:blow(1),hp:h.maxHp}};

/* a page closed on the road counts as turning back: what was earned so far is kept */
function noteRoad(){if(S&&!S.ended){grow().road={n:pointsOf(false,true).sum,p:1,c:S.classId};NB.persist()}}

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
 {ginger:3,tofu:3,mushroom:2,lotus:1,honey:1},{honey:4,mushroom:3,lotus:1.5,ginger:1.5,pepper:1},{pepper:3,ginger:2,peach:2,tofu:1.5,honey:1.5},
 {peach:2.5,ginger:2.5,mushroom:2.5,honey:1.5,tofu:1.5,pepper:1}];
const wild=()=>{const g=GROWS[S?S.region:0]||GROWS[0];return wpick(Object.keys(g),k=>g[k])};
function forage(id,n=1,at){if(!S||!FOOD[id]||n<=0)return;if(vow("cold")){gold(4*n,at);return}S.pantry[id]=(S.pantry[id]||0)+n;NB.emit("ingredient",{id,name:FOOD[id].name,icon:foodIcon(id),n,at:at||NB.hero,total:S.pantry[id]})}
const forageAll=m=>{for(const k in m)forage(k,m[k])};
function harvest(n,h){
  if(n.type==="boss"){if(!n.last)forageAll({ginseng:1,peach:1});return}
  if(n.type==="elite"){forage(wild(),1,h);forage(NB.chance(.35)?NB.chance(.4)?"ginseng":"peach":wild(),1,h)}else if(NB.chance(.6))forage(wild(),1,h);
}
/* a dish has the shape of a boon while it lasts. heal = share of health, fights = how long, now() = lasting effect */
const DISHES=R.dishes=[
 {id:"lotusbroth",name:"Lotus Root in Clear Broth",glyph:"lotus",school:"rime",needs:{lotus:2,tofu:1},heal:.4,fights:4,rarity:1,hp:"a",v:{a:.2},desc:"start every room with a shield of {a#}.",say:"The holes are where the river used to talk through.",on:{roomStart(e,v){C.shield(NB.hero,v.a)}}},
 {id:"stonetofu",name:"Stone Tofu, Five Ways",glyph:"tofu",school:"steel",needs:{tofu:3},heal:.4,fights:4,rarity:1,v:{a:.25},desc:"take {a%} less damage.",say:"All five ways are the same way. It is very dependable tofu.",on:{preDamage(e,v){if(e.tgt===NB.hero)e.amount*=1-v.a}}},
 {id:"gingersoup",name:"Ginger Soup for Wet Monks",glyph:"ginger",school:"verdant",needs:{ginger:2,honey:1},heal:.45,fights:4,rarity:1,v:{a:.15},desc:"move {a%} faster. Slows, stuns and burns end after 1 second.",say:"If you are not sweating, it is only tea.",mods(m,v){m.speed+=v.a},on:{status(e){if(e.tgt===NB.hero&&e.s.def.harmful)e.s.t=Math.min(e.s.t,1)}}},
 {id:"dumplings",name:"Cloud-Ear Dumplings",glyph:"mushroom",school:"hollow",needs:{mushroom:2,ginger:1},heal:.35,fights:4,rarity:1,v:{a:.22},desc:"cooldowns are {a%} shorter.",say:"They listen while you chew. Chew politely.",mods(m,v){m.cdr+=v.a}},
 {id:"noodles",name:"Fire-Pepper Noodles",glyph:"pepper",school:"ember",needs:{pepper:2,tofu:1},heal:.3,fights:4,rarity:1,v:{a:150},desc:"every third basic attack burns all foes in front for {a#}.",say:"You will taste it now, and again later, and then the demons will.",on:{damage(e,v,b){if(!direct(e)||!lightEnd(e)||!ready(b,.5))return;const h=NB.hero,a=NB.ang(h,e.tgt),l=5.5*area();for(const t of C.cone("hero",h.x,h.z,a,1.1,l)){hit(b,t,v.a,"ember");put(t,"burn",{stacks:2,power:1.3})}for(let i=1;i<4;i++)fx("burst",h.x+Math.sin(a)*i*1.6,1,h.z+Math.cos(a)*i*1.6,{school:"ember",n:9,speed:4+i,up:1})}}},
 {id:"redboy",name:"Red Boy's Dare",glyph:"pepper",school:"ember",needs:{pepper:3},heal:.1,fights:4,rarity:2,v:{a:.1,b:.25},desc:"gain {a%} critical chance. Critical hits deal {b%} more.",say:"Nobody has finished the bowl. Two have finished the argument.",mods(m,v){m.crit+=v.a;m.critMul+=v.b*2}},
 {id:"smokeeye",name:"Smoke-Eye Tea",glyph:"eye",school:"gale",needs:{pepper:1,ginger:1,mushroom:1},heal:.25,fights:4,rarity:2,v:{a:1.5},desc:"every {a} seconds, one hit is always critical.",say:"One cup, and you can see through walls. Mostly you see other walls.",on:{preDamage(e,v,b){if(direct(e)&&ready(b,v.a))e.forceCrit=true}}},
 {id:"riceballs",name:"Rice Balls as Big as a Fist",glyph:"fist",school:"steel",needs:{tofu:1,lotus:1,pepper:1},heal:.35,fights:4,rarity:1,up:"a",v:{a:.4,b:220},desc:"your right button attack deals {a%} more and hits foes nearby for {b#}.",say:"There is no rice in them. There was a misunderstanding.",mods(m,v){m.slot[1]+=v.a},on:{damage(e,v,b){if(direct(e)&&slotOf(e)===1&&ready(b,.6))blast(b,e.tgt.x,e.tgt.z,3,v.b,"steel",{ring:true,knock:5})}}},
 {id:"somersault",name:"Somersault Buns",glyph:"cloud",school:"gale",needs:{honey:1,mushroom:1,ginger:1},heal:.35,fights:4,rarity:1,v:{a:420},desc:"gain one more dash. Dashing through foes deals {a#} damage.",say:"Eat sitting down. Really. Hold on to something.",mods(m){m.dashes+=1},on:{dash(e,v,b){const h=e.h,x=h.x,z=h.z,len=((h.def.dash&&h.def.dash.dist)||4.6)+.5;C.after(.12,()=>{for(const t of C.line("hero",x,z,e.a,len,2.2))hit(b,t,v.a,"gale",{knock:4});for(let i=0;i<3;i++)fx("burst",x+Math.sin(e.a)*len*i/2.5,.5,z+Math.cos(e.a)*len*i/2.5,{school:"gale",n:7,speed:3})})}}},
 {id:"marshal",name:"The Marshal's Breakfast",glyph:"pig",school:"radiant",needs:{tofu:2,mushroom:1,honey:1},heal:.5,fights:5,rarity:2,up:"a",v:{a:.2},desc:"deal {a%} more damage.",say:"It serves nine. He would like it noted that he shared.",mods(m,v){m.dmg+=v.a}},
 {id:"congee",name:"Eight-Treasure Congee, Four Short",glyph:"bowl",school:"radiant",needs:{lotus:1,mushroom:1,tofu:1,honey:1},heal:.45,fights:5,rarity:2,v:{a:.8},desc:"your ultimate charges {a%} faster.",say:"The other four treasures are friendship. He counted twice.",on:{damage(e,v){if(mine(e))charge(e.dealt/toll(e.tgt)*v.a)}}},
 {id:"peachhalves",name:"Peach Halves in Honey",glyph:"honey",school:"verdant",needs:{peach:1,honey:2},heal:.55,fights:4,rarity:2,hp:"a",v:{a:.014},desc:"every kill heals you for {a#}.",say:"Three thousand years on the tree, and you ate it in two bites.",on:{death(e,v){C.heal(NB.hero,NB.hero,v.a,{quiet:true})}}},
 {id:"flatpeach",name:"A Whole Flat Peach",glyph:"peach",school:"glass",needs:{peach:2,honey:1},heal:1,fights:0,rarity:2,hp:"a",v:{a:.13},desc:"gain {a#} health for the rest of the journey.",say:"Eat it slowly. Somewhere a banquet is one short.",now(v){bonus("maxHp",v.a)}},
 {id:"ginsengsilk",name:"Ginseng Fruit, Caught in Silk",glyph:"ginseng",school:"radiant",needs:{ginseng:1,honey:1},heal:1,fights:5,rarity:3,v:{a:.4},desc:"if you die, get up once with {a%} health.",say:"It looks at you while you eat it. That is how you know it is fresh.",on:{lethal(l,v,b){if(l.prevent||b.used)return;b.used=true;l.prevent=true;const h=NB.hero;h.hp=Math.round(h.maxHp*v.a);standUp(h);banner("Not Today","You get up again.");endDish()}}},
 {id:"sagesoup",name:"Fruit Soup for Difficult Sages",glyph:"pot",school:"spirit",needs:{ginseng:1,lotus:1,peach:1},heal:.8,fights:5,rarity:3,v:{a:8},desc:"every {a} seconds, one hit does nothing to you.",say:"It turns out they were only ever hungry.",on:{preDamage(e,v,b){if(e.tgt!==NB.hero||!e.src||!foe(e.src)||e.kind==="dot"||!ready(b,v.a))return;e.cancel=true;const h=NB.hero;fx("ring",h.x,h.z,1.6,{school:"radiant",dur:.35});fx("burst",h.x,1.2,h.z,{school:"radiant",n:12,speed:5});sfx("block")}}},
 {id:"ironpellets",name:"Iron Pellets, Molten Copper",glyph:"mountain",school:"steel",cls:"monk",needs:{ginger:1},heal:0,fights:0,rarity:2,up:"a",v:{a:.14},desc:"deal {a%} more damage for the rest of the journey.",say:"The old menu. He put ginger in it this time.",now(v){S.pellets=1;bonus("dmg",v.a)}}
];
/* the values of a dish for the hero of this moment */
const dishV=d=>{const o={};for(const k in d.v)o[k]=scaled(d,k,d.v[k]);return o};
const cap=t=>t?t[0].toUpperCase()+t.slice(1):t;
const dishById=id=>DISHES.find(d=>d.id===id);
for(const d of DISHES)if(d.fights)NB.defStatus("dish_"+d.id,{name:d.name,glyph:d.glyph,school:d.school,harmful:false,dur:9999,maxStacks:9,dish:true,desc:cap(fill(d.desc,d.v,null))});
const canCook=d=>Object.keys(d.needs).every(k=>(S.pantry[k]||0)>=d.needs[k]);
const missing=d=>{const m={};for(const k in d.needs){const q=d.needs[k]-(S.pantry[k]||0);if(q>0)m[k]=q}return m};
const missN=d=>{const m=missing(d);let n=0;for(const k in m)n+=m[k];return n};
const dishFights=d=>d.fights||0;
const dishText=d=>{const e=fill(d.desc,dishV(d),null),n=dishFights(d);return(d.heal?(d.heal>=1?"Heal to full health.\n":"Heal "+Math.round(d.heal*100)+"% of your health.\n"):"")+(n?"For "+n+" fights: "+e:cap(e))};
function dishBuff(){const h=NB.hero,q=S.dish;if(!h||!q)return;let s=C.has(h,"dish_"+q.id);if(!s)s=C.status(h,"dish_"+q.id);if(s){s.stacks=q.left;s.t=s.dur=9999}}
function endDish(){const q=S.dish;if(!q)return;S.dish=null;if(NB.hero)C.cleanse(NB.hero,"dish_"+q.id);C.after(0,()=>{if(S&&!S.ended)R.recalc()})}
function dishDown(){const q=S.dish;if(!q)return;q.left--;if(q.left<=0){endDish();NB.emit("dish",{id:q.id,name:q.name,left:0});return}dishBuff();NB.emit("dish",{id:q.id,name:q.name,left:q.left})}
function serve(d){
  for(const k in d.needs)S.pantry[k]-=d.needs[k];if(S.dish)endDish();S.cooked++;const k="cooked",m=mem();m[k]=m[k]||{};m[k][d.id]=1;
  const v=dishV(d);if(d.now)d.now(v);if(d.fights){S.dish={id:d.id,def:d,v,name:d.name,icon:{glyph:d.glyph,school:d.school},left:dishFights(d),desc:cap(fill(d.desc,v,null))};NB.statuses["dish_"+d.id].desc=S.dish.desc}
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
/* ---- how hard, from the first room to the last. pos counts the rooms, 0 to 44. Every value is start + step * pos + bend * pos * pos. The bend is there because the hero
   gathers from three sides at once, levels, build and blessings: gentle in the first kingdoms, where a new hero has nothing yet, steeper at the end.
   hp for common foes, great for elites, king for demon kings, crowd (size of a wave), elite (chance of a captain in a normal fight, from the third kingdom on).
   What hurts the hero is a fixed share of his health, see C.HURT in combat.js. hurt lets it grow about as much as his armour, shields and healing do. Trial levels and vows raise it further.
   The hero grows in few big steps instead: see GROW. Read by the foes and the core; trial levels multiply the fields of NB.difficulty after this ---- */
const HARD=R.hard={hp:[4,.7,.02],great:[12000,1900,45],king:[19,8.8,.275],hurt:[.87,.084],pace:[1.12,.014],crowd:[3.3,.02],elite:[.17,.001],end:.56};/* end: the last hall has three kings, one after the other */
/* what one level is worth, as a share of the base: one level for every demon king that falls, 1 to 9. sky: one step of the endless evening (heaven.js), small and many */
const GROW=R.grow={dmg:.23,hp:.16,sky:{dmg:.0427,hp:.0299}},STEPS=ROAD.length*(ROOMS+1)-1;
const posOf=n=>n?legOf(n.region!==undefined?n.region:ROAD[0])*(ROOMS+1)+(n.type==="boss"?ROOMS:Math.min(ROOMS-1,n.index||0)):0;R.pos=posOf;
/* inside a kingdom the common foes hardly grow, the next kingdom is a step up: the hero feels every find of this kingdom, and then the new one pushes back */
/* some heroes sweep a crowd away in half the time of the others. A foe has to live long enough to strike once, so against them the common foes stand a little longer (measured over whole journeys) */
const LIFE=R.foeLife={rogue:2.3,demonhunter:1.6,hunter:1.8,mage:1.75,paladin:1.4,priest:1.8,shaman:1.4,warlock:1.35,monk:1.25,deathknight:1.2,druid:1.2,evoker:1.1,warrior:1};
const STAIR=[1.3,.3],stair=p=>{const i=p%(ROOMS+1),l=p-i;return l<1||i>=ROOMS?p:l+STAIR[0]+i*STAIR[1]};
/* the road answers a strong build, from the seventh point on, in full at thirty: more foes, harder blows, kings who last. Less than the points give, so every point still pays */
const ANSWER=R.answer={from:6,full:30,hp:.3,king:.55,hurt:.5,crowd:.3,pace:.06},strong=()=>{const c=S&&S.classId;return c&&R.build?NB.clamp((R.build.spent(c)-ANSWER.from)/(ANSWER.full-ANSWER.from),0,1):0};
/* the quickest heroes are hardly ever caught: against them more foes come, and they strike a little faster */
const PRESS=R.press={rogue:[1.3,1.1],demonhunter:[1.12,1.05],priest:[1.12,1]};
const setHard=n=>{const q=strong(),A=ANSWER,W=PRESS[S&&S.classId]||[1,1],b=n.type==="boss",p=b?posOf(n):stair(posOf(n)),v=k=>(HARD[k][0]+HARD[k][1]*p+(HARD[k][2]||0)*p*p)*(k==="king"&&p>=STEPS-.5?HARD.end:1);const L=LIFE[S&&S.classId||NB.hero&&NB.hero.cls]||1;NB.difficulty={x:p/STEPS,foeHp:v(b?"king":"hp")*(b?1:L)*(1+q*(b?A.king:A.hp)),foeDmg:v("hurt")*(1+q*A.hurt),foeSpeed:v("pace")*(1+q*A.pace)*W[1],great:v("great")/v(b?"king":"hp")/(b?1:L),kin:b?L*v("hp")/v("king"):1,eliteChance:legOf(n.region)>1?v("elite"):0,crowd:v("crowd")*(1+q*A.crowd)*W[0]}};
/* the four who fight from afar hit fewer foes at once and have hardly a skill that heals, the close fighters heal themselves all the time.
   So every foe they bring down gives a little health back while it falls
   (share of the hero's health for a whole common foe, captain, demon king), and so does a cleared room. who: more for the ones who are caught most often */
/* who stands next to the foe takes 15% less from everything but the deadly blows (closeWho: more for the one who has no way to heal himself). Asked at every blow, since one hero changes his shape */
R.closeAid=.95;R.closeWho={monk:.8};NB.on("preDamage",e=>{const h=NB.hero;if(h&&e.tgt===h&&h.def.melee&&e.hurt!=="deadly")e.amount*=R.closeWho[h.cls]||R.closeAid;
  /* who is hardly ever caught pays more when it happens, who is caught all the time pays less (measured over whole journeys) */
  if(h&&e.tgt===h&&e.src&&e.hurt!=="deadly")e.amount*=R.frail[h.cls]||1});R.frail={rogue:2.2,demonhunter:1.9,priest:1.5,deathknight:1.05,shaman:.85,druid:.95,mage:.85,warlock:.75,warrior:.75,paladin:.95};
const FARAID=R.farAid={rest:.04,leech:[.0045,.02,.25]/* crowds are large now, so one small foe gives little */,who:{mage:1.3,priest:1.25,warlock:1.1,hunter:1.15}},afar=h=>!!(h&&h.abs&&h.abs[0]&&h.abs[0].range>5);let sip=0;
NB.on("damage",e=>{const h=NB.hero,t=e.tgt;if(!h||!h.alive||e.src!==h||t.team!=="foe"||!(e.dealt>0)||!afar(h))return;
  if(t.add||!t.maxHp)return;sip+=h.maxHp*FARAID.leech[t.boss?2:t.elite?1:0]*Math.min(1,e.dealt/t.maxHp)*(FARAID.who[h.cls]||1);if(sip>=3){C.heal(h,h,Math.floor(sip),{quiet:true});sip-=Math.floor(sip)}});
NB.on("roomClear",e=>{const h=NB.hero;sip=0;if(h&&h.alive&&afar(h)&&e&&e.node&&/fight|elite/.test(e.node.type))C.heal(h,h,Math.round(h.maxHp*FARAID.rest*(FARAID.who[h.cls]||1)),{quiet:true})});

/* ---- treasures (internal: gear). STAT[key] = [words, how it is shown]: 0 plain, 1 per cent, 2 health like, 3 points of the gourd ---- */
const STAT={dmg:["damage",1],crit:["critical chance",1],critMul:["critical damage",1],haste:["attack speed",1],basic:["basic attack damage",1],heavy:["right button damage",1],skill:["Q, E and R damage",1],
 maxHp:["health",2],armor:["armour",0],ward:["shield in every room",2],speed:["speed",1],heal:["healing",1],cdr:["shorter cooldowns",1],gain:["resource gained",1],toll:["ultimate charge in every room",3],luck:["more rare rewards",1],leech:["of damage as healing",1],gold:["silver found",1]};
const amtOf=(k,x)=>{const t=STAT[k][1];return t===1?(x*100<9.95?num(x*100):Math.round(x*100))+"%":t===2?NB.n(x):t===3?num(x)+"%":num(x)};
const statText=(k,v)=>"+"+amtOf(k,v)+" "+STAT[k][0];
/* a normal weapon is worth 12 to 18% damage, a normal robe 10 to 15% health, a normal charm one thing you notice */
const SLOT={
 weapon:{main:["dmg",.12],extra:{crit:.05,critMul:.2,haste:.08,basic:.3,heavy:.28,skill:.14,leech:.004}},
 coat:{main:["maxHp",.1],extra:{armor:8,ward:.06,speed:.05,heal:.15,cdr:.06,gain:.12}},
 charm:{main:null,extra:{crit:.07,cdr:.08,gain:.18,toll:12,luck:.16,gold:.25,skill:.18,haste:.12,dmg:.1,ward:.08}}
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
  {id:"lastword",name:"The Last Word",glyph:"nova",school:"steel",v:{a:[2,1]},desc:"Every third basic attack hits again for {a%} of its damage.",say:"It has never lost an argument. It has lost several friends.",on:{damage(e,v,b){if(!direct(e)||!lightEnd(e))return;const t=e.tgt,am=e.dealt*v.a;C.after(.12,()=>echo(b,t,am,e.school))}}},
  {id:"fromabove",name:"Hello From Above",glyph:"cloud",school:"gale",up:"a",v:{a:[.35,.2]},desc:"Deal {a%} more to foes above 80% health.",say:"It is polite to announce yourself. It does not say when.",on:{preDamage(e,v){if(mine(e)&&e.tgt.hp>e.tgt.maxHp*.8)e.amount*=1+v.a}}},
  {id:"thunderloan",name:"Thunder on Loan",glyph:"bolt",school:"gale",v:{a:[220,130]},desc:"Critical hits jump to another foe for {a#}.",say:"Due back at the Ministry last spring.",on:{damage(e,v,b){if(!e.crit||!direct(e)||!ready(b,.3))return;const t=C.nearest("hero",e.tgt.x,e.tgt.z,6,[e.tgt]);if(t){fx("beam",e.tgt.x,1.2,e.tgt.z,t.x,1.2,t.z,{school:"gale",w:.12,dur:.2});hit(b,t,v.a,"gale")}}}},
  {id:"courtesy",name:"A Bandit's Courtesy",glyph:"coin",school:"radiant",v:{a:[1,1],b:[6,4]},desc:"A right button attack that kills drops {a} silver and gives {b}% ultimate charge.",say:"He always said thank you. That is how they caught him.",on:{death(e,v,b){if(e.ev&&e.ev.src===NB.hero&&slotOf(e.ev)===1&&ready(b,.3)){gold(v.a,e.ent);charge(v.b)}}}},
  {id:"shortsermon",name:"The Short Sermon",glyph:"sutra",school:"spirit",hp:"a",v:{a:[.02,.012]},desc:"Kills with Q, E or R heal you for {a#}.",say:"Be good. That is the whole of it. The rest is emphasis.",on:{death(e,v){if(e.ev&&e.ev.src===NB.hero&&isSkill(slotOf(e.ev)))C.heal(NB.hero,NB.hero,v.a)}}},
  {id:"answersname",name:"It Knows Your Name",glyph:"gourd",school:"hollow",v:{a:[.7,.35]},desc:"Critical hits hit again a second later for {a%} of the damage.",say:"It called out. He answered. That was the mistake.",on:{damage(e,v,b){if(!e.crit||!direct(e)||!ready(b,.3))return;const t=e.tgt,am=e.dealt*v.a;C.after(1,()=>{echo(b,t,am,"hollow");if(t.alive)fx("burst",t.x,1.2,t.z,{school:"hollow",n:14,speed:5})})}}}],
 coat:[
  {id:"notyet",name:"The Not Yet Robe",glyph:"rope",school:"spirit",hp:"a",v:{a:[.2,.12]},desc:"Once per room, falling below 30% health gives a shield of {a#}.",say:"Death read the label and went to ask a colleague.",on:{roomStart(e,v,b){b.used=false},damage(e,v,b){const h=NB.hero;if(e.tgt===h&&!b.used&&h.hp>0&&h.hp<h.maxHp*.3){b.used=true;C.shield(h,v.a,h.maxHp*.25);fx("ring",h.x,h.z,2,{school:"spirit",dur:.5})}}}},
  {id:"warmlining",name:"Lined With Furnace Ash",glyph:"flame",school:"ember",v:{a:[200,120]},desc:"Foes close to you take {a#} damage a second.",say:"Laojun would like to know who swept his floor.",tick(dt,v,b){if(ready(b,1)){const h=NB.hero;for(const t of C.circle("hero",h.x,h.z,2.6))hit(b,t,v.a,"ember")}}},
  {id:"emptyskin",name:"The Coat It Left Behind",glyph:"cloak",school:"hollow",hp:"a",v:{a:[.018,.01]},desc:"Every dash gives you a shield of {a#}.",say:"A cicada wore it first. Then a monk. Ten times.",on:{dash(e,v,b){if(ready(b,2))C.shield(e.h,v.a)}}},
  {id:"nursery",name:"The Pond Nurse's Apron",glyph:"lotus",school:"verdant",hp:"a",v:{a:[.01,.006]},desc:"After 5 seconds without being hit, heal {a#} a second.",say:"She counts the fish every evening. She is still one short.",on:{damage(e,v,b){if(e.tgt===NB.hero)b.hurt=NB.time}},tick(dt,v,b){if(NB.time-(b.hurt||0)>5&&ready(b,1))C.heal(NB.hero,NB.hero,v.a,{quiet:true})}},
  {id:"hedgehog",name:"The Friendly Hedgehog",glyph:"trap",school:"steel",v:{a:[300,180]},desc:"Foes that hit you take {a#} damage.",say:"He meant it as a hug.",on:{damage(e,v,b){if(e.tgt===NB.hero&&e.src&&foe(e.src)&&ready(b,.4))hit(b,e.src,v.a,"steel")}}}],
 charm:[
  {id:"rudeword",name:"A Rude Word in Sanskrit",glyph:"rune",school:"hollow",v:{a:[800,480],b:[2,1]},desc:"Interrupting a foe or breaking its armour deals {a#} and takes {b} seconds off Q, E and R.",say:"The scholars translate it as an expression of surprise.",on:{interrupt(e,v,b){if(!foe(e.ent))return;hit(b,e.ent,v.a,"hollow");for(let s=2;s<5;s++)cut(s,v.b)},break(e,v,b){hit(b,e.ent,v.a,"hollow");for(let s=2;s<5;s++)cut(s,v.b)}}},
  {id:"earlybird",name:"The Hour of the Rooster",glyph:"hourglass",school:"glass",up:"a",v:{a:[.35,.2]},desc:"Deal {a%} more damage for the first 10 seconds of every room.",say:"One crow from the right bird and a scorpion falls down dead. It has happened.",on:{roomStart(e,v,b){b.from=NB.time},preDamage(e,v,b){if(mine(e)&&NB.time-(b.from||0)<10)e.amount*=1+v.a}}},
  {id:"borrowedlotus",name:"A Lotus, Briefly",glyph:"lotus",school:"radiant",hp:"a",v:{a:[.12,.07]},desc:"Your ultimate heals you for {a#} and gives an equal shield.",say:"Return it before she counts them.",on:{ability(e,v){if(e.a.ult){C.shield(e.h,v.a);C.heal(e.h,e.h,v.a)}}}},
  {id:"papercrane",name:"A Crane Folded From a Bill",glyph:"wing",school:"hollow",v:{a:[420,250]},desc:"Q, E and R send out a crane that hits for {a#}.",say:"Unpaid, but beautifully made.",on:{ability(e,v,b){if(isSkill(e.a.slot)&&ready(b,.4))crane(b,e.h.x,e.h.z,NB.rand(NB.TAU),v.a)}}},
  {id:"spareear",name:"One of Six Ears",glyph:"monkey",school:"spirit",v:{a:[.1,.06]},desc:"Kills have {a%} chance to make Q, E and R ready again.",say:"It hears things a moment before they happen. It mostly hears complaints.",on:{death(e,v){if(NB.chance(v.a))for(let s=2;s<5;s++)cut(s,99)}}}]
};
function makeGear(slot,o={}){
  const def=SLOT[slot],q=o.rarity!==undefined?o.rarity:rollRarity(o),rg=along(),k=1+.35*q,st={};
  /* health and shield are shares of his health, damage grows with his level like the blessings, the rest a little with the road */
  const put=(id,b)=>{const t=STAT[id][1],v=(t===2?b*(S&&S.body||280):/^(dmg|basic|heavy|skill)$/.test(id)?b*(1+.5*(S&&S.grown||0)):b*(1+.15*rg))*k*NB.rand(.9,1.12);st[id]=(st[id]||0)+(STAT[id][1]===1?Math.round(v*1000)/1000:Math.max(1,Math.round(v)))};
  if(def.main)put(...def.main);
  const keys=NB.shuffle(Object.keys(def.extra)),n=(def.main?0:1)+[NB.chance(.5)?1:0,1,2,2][q];for(let i=0;i<n;i++)put(keys[i],def.extra[keys[i]]);
  const w=WEAPON[S&&S.classId]||WEAPON.warrior,ch=NB.pick(CHARMS);let glyph=slot==="weapon"?w[0]:slot==="coat"?"cloak":ch[1];const noun=slot==="weapon"?NB.pick(w[1]):slot==="coat"?NB.pick(COATS):ch[0];
  const it={slot,rarity:q,stats:st,name:q<2?NB.pick(ADJ[q])+" "+noun:noun+" "+NB.pick(OF),flavour:NB.pick(FLAVOUR[slot]),icon:{glyph,school:["steel","verdant","glass","radiant"][q]},special:null,power:null};
  if(q>=2){const worn=S&&S.gear[slot]&&S.gear[slot].power,p=NB.pick(POWER[slot].filter(p=>(!worn||p.id!==worn.id)&&(!p.goal||bookHas(p.goal)))),v={};for(const x in p.v)v[x]=scaled(p,x,p.v[x][0]+p.v[x][1]*(q-2));
    it.power={id:p.id,def:p,v};it.special={id:p.id,name:p.name,desc:fill(p.desc,v)};if(q===3){it.name=p.name;it.flavour=p.say;it.icon={glyph:slot==="weapon"?glyph:p.glyph,school:p.school}}}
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
function gearChoice(it){const c=compare(it);return{title:it.name,desc:c.desc,rarity:it.rarity,icon:it.icon,kind:"gear",tag:{weapon:"Weapon",coat:"Robe",charm:"Charm"}[it.slot]+(c.worn?", instead of "+c.worn.name:""),flavour:c.desc.length<120?it.flavour:"",item:it,compare:c,...(it.power?brief(it.power.def,it.power.v):{}),apply(){S.gear[it.slot]=it;R.recalc();sfx("gearUp")}}}

/* ---- rarity, boon offers ---- */
function rollRarity(o={}){
  const rg=along(),l=(o.luck||0)+((NB.hero&&NB.hero.mods.luck)||0),r=Math.random();
  const p3=.015+.02*rg+.05*l,p2=p3+.08+.05*rg+.14*l,p1=p2+.32+.04*rg+.22*l;
  return NB.clamp(r<p3?3:r<p2?2:r<p1?1:0,o.min||0,3);
}
const owned=id=>S.boons.find(b=>b.id===id);
const open=d=>!owned(d.id)&&(!d.goal||bookHas(d.goal))&&(!d.cls||d.cls===S.classId)&&(!d.near||!!(NB.classes[S.classId]||{}).melee)&&(!d.needs||d.needs.every(g=>g.some(owned)||(g.nat&&(NATURAL[S.classId]||[]).includes(g.nat))));
const maxed=b=>b.level>=b.def.max;
function addBoon(id,rarity=0){
  const d=BOONS[id];if(!d||!S)return null;let b=owned(id);
  if(b){if(maxed(b))return b;b.level++;b.rarity=Math.max(b.rarity,rarity)}
  else{b={id,def:d,name:d.name,patron:d.patron,patronName:PATRONS[d.patron].name,school:d.school,icon:{glyph:d.glyph,school:d.school},rarity:Math.max(rarity,d.min),level:1};S.boons.push(b);if(d.patron==="pact")note("pacts")}
  R.recalc();return b;
}
R.addBoon=addBoon;
function boonChoice(d,rarity){const q=Math.max(rarity,d.min);return{title:d.name,desc:fill(d.desc,valuesOf(d,q,1)),rarity:q,icon:{glyph:d.glyph,school:d.school},kind:"boon",tag:PATRONS[d.patron].name,id:d.id,patron:d.patron,...brief(d,valuesOf(d,q,1)),apply(){addBoon(d.id,q);sfx("boon")}}}
function upChoice(b){return{title:b.name,desc:fill(b.def.desc,b.v,valuesOf(b.def,b.rarity,b.level+1)),rarity:b.rarity,icon:b.icon,kind:"upgrade",tag:"Level "+b.level+" \u2192 "+(b.level+1),id:b.id,patron:b.patron,...brief(b.def,b.v,valuesOf(b.def,b.rarity,b.level+1)),apply(){addBoon(b.id);sfx("boon")}}}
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
const life=x=>Math.round(x*(S&&S.body||280));   /* a share of the hero's health */
const plain=(title,desc,glyph,school,kind,apply,rarity=1,tag="")=>({title,desc,rarity,icon:{glyph,school},kind,tag,apply});
const goldFor=()=>Math.round((30+6*along())*NB.rand(.9,1.15)*(vow("purse")?.5:1));
const goldPick=n=>plain("The Whole Bowl","Gain "+n+" silver.","coin","radiant","gold",()=>{S.gold+=n;NB.emit("gold",{n,total:S.gold,at:NB.hero});sfx("coin")});
const healPick=()=>plain("Soup by the Road","Heal 35% of your health.","bowl","verdant","heal",()=>mend(.35),0);
const KIND={
 gear:{label:"Gear",icon:{glyph:"bag",school:"steel"},make:e=>({title:"Left by the Road",sub:"Somebody put these down to rest their arms, and never came back. Take one.",school:"steel",choices:NB.shuffle(["weapon","coat","charm"]).map(s=>gearChoice(makeGear(s,e?{luck:.5,min:1}:{})))})},
 gold:{label:"Silver",icon:{glyph:"coin",school:"radiant"},make:()=>{const n=goldFor();return{title:"The Offering Bowl",sub:"The shrine is empty and the bowl is full. The statue is looking the other way.",school:"radiant",choices:[goldPick(n),plain("Half, and a Bow","Gain "+Math.round(n/2)+" silver and heal 20% of your health.","hand","verdant","gold",()=>{gold(n/2/(S.goldMul||1));mend(.2)}),plain("Leave It Fuller","Gain 3 armour.","lotus","steel","armor",()=>bonus("armor",3))]}}},
 heart:{label:"Health",icon:{glyph:"heart",school:"verdant"},make:e=>({title:"A Warm Stone",sub:"It has been part of a mountain for a long time. It would like to try being part of you.",school:"verdant",choices:[(n=>plain("Keep It by Your Heart","Gain "+NB.n(n)+" health.","heart","verdant","maxhp",()=>{bonus("maxHp",n)}))(life(e?.15:.1)),plain("Sew It in the Lining","Gain "+(e?14:9)+" armour.","shield","steel","armor",()=>{bonus("armor",e?14:9)}),healPick()]})},
 temper:{label:"Upgrade",icon:{glyph:"anvil",school:"ember"},make:()=>({title:"A Cooling Furnace",sub:"Laojun is out, and the coals are still red. Something you already own could go back in.",school:"ember",choices:ups(3)})},
 oath:{label:"Hero blessing",icon:{glyph:"mountain",school:"spirit"},make:e=>{const l=LIST.filter(d=>d.patron==="oath"&&open(d)).map(d=>boonChoice(d,Math.max(1,rollRarity({luck:e?.6:.2}))));return{title:PATRONS.oath.name,sub:sayOf("oath"),school:"spirit",choices:l.concat(ups(3-l.length,b=>b.patron==="oath")).concat(ups(1,b=>b.patron!=="oath")).slice(0,3)}}},
 larder:{label:"Ingredients",icon:{glyph:"mushroom",school:"verdant"},make:e=>({title:"A Full Basket",sub:"Good things to eat, and nobody near them. Carry one home to the old god's pot.",school:"verdant",choices:basketPicks(e)})},
 heal:{label:"Soup",icon:{glyph:"bowl",school:"verdant"},make:()=>({title:"Soup by the Road",sub:"Nobody is guarding it. It is only soup.",school:"verdant",choices:[healPick(),(n=>plain("Take the Bowl","Gain "+NB.n(n)+" health.","shield","steel","maxhp",()=>{bonus("maxHp",n)},0))(life(.05))]})}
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
   ["Under the King's Chair","He has been sitting on these for three years. You may take one."],["Behind the Last Thread","Three things wrapped in silk. None of them are moving."],["On the Last Table","They had not started on these yet."],["On the Furnace Shelf","Three more things that Laojun has not missed yet."],["Under the Golden Bowl","He heard you coming, and left these behind."],["On the Wedding Table","Three presents. Nobody is coming to unwrap them."]][S.region];
  const l=offer(null,2,{luck:.8,min:2,fresh:true});l.push(gearChoice(makeGear(NB.pick(["weapon","coat","charm"]),{rarity:NB.chance(.35)?3:2})));
  return{title:b[0],sub:b[1],school:"radiant",choices:l};
}

/* ---- the Old White Turtle, who sells ---- */
function shopStock(){
  const k=(1-.08*vig("haggle"))*1.15*(1+.12*along()),price=n=>Math.round(n*k/5)*5,items=[];
  const add=(c,cost)=>{const a=c.apply;c.cost=price(cost);c.sold=false;c.can=()=>!c.sold&&S.gold>=c.cost;c.buy=()=>{if(!c.can())return false;S.gold-=c.cost;c.sold=true;note("bought");a();R.recalc();sfx("shop");return true};c.apply=c.buy;items.push(c)};
  for(const c of offer(null,2,{luck:.15,fresh:true}))add(c,78+34*c.rarity);
  const g=gearChoice(makeGear(NB.pick(["weapon","coat","charm"]),{luck:.3}));add(g,45+28*g.rarity);
  const near=vow("cold")?[]:DISHES.filter(d=>!d.cls&&!d.needs.ginseng&&!canCook(d)).sort((a,b)=>missN(a)-missN(b)).slice(0,4),d=near.length?NB.pick(near):null;
  if(d&&NB.hero.hp>=NB.hero.maxHp*.55){const m=missing(d);add(plain("What Your Pot Is Missing",cap(foodText(m))+".\nThen you can cook "+d.name+".",Object.keys(m)[0],FOOD[Object.keys(m)[0]].school,"food",()=>forageAll(m),1,"Ingredients"),12+13*missN(d))}
  /* the other half of the shell: health. Blows cost something now, so this is where much of the silver goes. What is bought again and again gets dearer */
  const B=S.bought||(S.bought={soup:0,life:0,hide:0}),low=NB.hero.hp<NB.hero.maxHp*.55,again=k=>1+.25*B[k];
  add(plain("River-Weed Soup","Heal 40% of your health.","bowl","verdant","heal",()=>{B.soup++;mend(.4)},0,"Food"),38*again("soup"));
  if(!d||low)add(plain("The Whole Kettle","Heal all your health.","gourd","verdant","heal",()=>{B.soup++;mend(1)},1,"Food"),84*again("soup"));
  add(plain("A Coat Under the Coat","Gain 8 armour.","shield","steel","armor",()=>{B.hide++;bonus("armor",8)},1,"Clothing"),52*again("hide"));
  if(S.lives<1)add(plain("One More Sunrise","When you fall, you get up once more with 35% health.","hourglass","radiant","life",()=>{B.life++;S.lives++},2,"Charm"),120*(1+.4*B.life));
  const u=ups(1)[0];if(u)add(u,80);else{const n=life(.08);add(plain("Dry Socks","Gain "+NB.n(n)+" health.","foot","gale","maxhp",()=>{bonus("maxHp",n)},1,"Clothing"),60)}
  return{shop:true,title:"The Old White Turtle",sub:"Spend your silver",school:"rime",choices:items,get gold(){return S.gold}};
}

/* the heroes against each other, measured over whole journeys: who needs too long for a king strikes a little harder */
const EVEN={evoker:.18,priest:.16,deathknight:.1,rogue:.08,warrior:.04,shaman:-.08,druid:-.06,paladin:-.06};
/* ---- recalc: everything that shapes the hero's numbers ---- */
R.recalc=()=>{
  const h=NB.hero;if(!h||!S)return;if(C.CHAIN)C.CHAIN.time=CHAIN0;const m=C.baseMods(),t={maxHp:0,ward:0,toll:0,gold:0};
  const add=(k,v)=>{if(k in t)t[k]+=v;else if(k==="basic")m.slot[0]+=v;else if(k==="heavy")m.slot[1]+=v;else if(k==="skill"){for(const s of[2,3,4,6,7,8])m.slot[s]+=v}else if(typeof m[k]==="number")m[k]+=v};
  if(h.def&&typeof h.def.mods==="function"){try{h.def.mods(m,h)}catch(x){NB.fail(x,"class mods")}}
  const dmg0=m.dmg,hp0=t.maxHp;
  add("dmg",.04*vig("hands"));add("maxHp",12*vig("blanket"));add("armor",6*vig("buttons"));add("luck",.1*vig("thread"));add("speed",.03*vig("soles"));add("toll",5*vig("ear"));add("dashes",vig("wick"));
  {const M=mastery(S.lessons);add("dmg",M.dmg);add("maxHp",Math.round(h.def.hp*M.hp))}
  /* S.step: demon kings behind him. S.sky: steps of the endless evening */const sky=S.sky||0;add("dmg",GROW.dmg*S.step+GROW.sky.dmg*sky);add("dmg",(EVEN[h.cls]||0)*(1+GROW.dmg*S.step));add("maxHp",Math.round(h.def.hp*(GROW.hp*S.step+GROW.sky.hp*sky)));
  for(const k in S.bonus)add(k,S.bonus[k]);
  /* what his level gives him: the blessings grow along */
  S.grown=Math.max(0,m.dmg-dmg0-(S.bonus.dmg||0));S.body=h.def.hp+t.maxHp-hp0-(S.bonus.maxHp||0);for(const b of S.boons)freshen(b);
  for(const b of S.boons){b.def.mods&&b.def.mods(m,b.v);if(b.def.maxHp)t.maxHp+=b.def.maxHp(b.v)}
  for(const s in S.gear){const g=S.gear[s];if(g)for(const k in g.stats)add(k,g.stats[k])}
  if(S.dish&&S.dish.def.mods)S.dish.def.mods(m,S.dish.v);
  for(const l of S.lessons){if(l.def.mods)l.def.mods(m,l.v);if(l.def.maxHp)t.maxHp+=l.def.maxHp(l.v)}
  m.crit=Math.min(.75,m.crit);m.cdr=Math.min(.5,m.cdr);m.haste=Math.min(1.9,m.haste);m.speed=Math.min(1.6,m.speed);m.leech=Math.min(.06,m.leech);
  S.goldMul=1+t.gold;vowMods(m,h);S.ward=t.ward;S.tollStart=t.toll;h.mods=m;
  const old=h.maxHp;h.maxHp=Math.max(40,Math.round(h.def.hp+t.maxHp));if(h.maxHp>old)h.hp+=h.maxHp-old;h.hp=Math.min(h.hp,h.maxHp);
  h.dashN=Math.min(h.dashN,m.dashes);buildHooks();
};

/* ---- run structure ---- */
const BOSS=["The King of Miraculous Answers","The Bull Demon King","Yellow Brows","The Green Lion","The Hundred-Eyed Lord","The Three Kings","Gold Horn and Silver Horn","The Other Monkey King","The Lady of the Lute Cave"],
 PLACE=["The Heaven-Reaching River","The Flaming Mountains","Little Western Heaven","The Black Rooster Kingdom","The Silken Web Cave","Lion Camel Ridge","Flat-Top Mountain","Flower-Fruit Mountain","The Women's Kingdom"],
 SUB=["Eight hundred li of dark water","Eight hundred li of fire","A paradise with the paint still wet","A king in the well, a lion on the throne","Seven sisters, and tea you should not drink","A whole city, eaten by three kings","Two runaway boys and five stolen treasures","Two Monkey Kings, and one of them has six ears","No men, one queen, and a wedding nobody asked you about"],
 KINGPIC=[["fish","rime"],["bull","ember"],["sack","radiant"],["crown","gale"],["eye","verdant"],["wing","radiant"],["gourd","radiant"],["mask","radiant"],["scorpion","hollow"]];
R.places=PLACE;R.bosses=BOSS;R.subs=SUB;
const node=(type,o)=>Object.assign({type,region:S.region,leg:legOf(S.region),index:S.index,depth:S.depth,seed:NB.irand(1,2e9)},o);
const pantryN=()=>{let n=0;for(const k in S.pantry)n+=S.pantry[k];return n};
/* ---- exits. Every sign answers the same two questions in the same place: wait = what waits behind it, get = what you get for it. Both are {icon,title,line}, icon is a name of NB.signs.
   A small third row tells who comes to that map once it is won: guests = ["shop","rest","event"] ---- */
const WAIT={fight:{icon:"fight",title:"Fight",line:"Three waves"},champion:{icon:"hard",title:"Hard fight",line:"A foe with a name"},elite:{icon:"hard",title:"Hard fight",line:"Better reward"}},
 GET={gear:{icon:"gear",title:"Gear",line:"Weapon, robe or charm"},gold:{icon:"silver",title:"Silver",line:"For the shop"},heart:{icon:"health",title:"Health",line:"Or armour"},temper:{icon:"upgrade",title:"Upgrade",line:"For a blessing you have"},
  oath:{icon:"hero",title:"Hero blessing",line:"For your hero only"},larder:{icon:"food",title:"Ingredients",line:"For the kitchen"},heal:{icon:"health",title:"Health",line:"Hot soup"},king:{icon:"blessing",title:"New blessing",line:"Rare or better"},end:{icon:"end",title:"The last gate",line:"Trial eighty-one"}},
 GUEST=R.guestInfo={shop:{icon:"shop",title:"Shop",name:"The Turtle's Shop"},rest:{icon:"kitchen",title:"Kitchen",name:"Camp Kitchen"},event:{icon:"story",title:"Story",name:"A Story"}},
 /* what each patron is good for */
 GOD={guanyin:"Guanyin: shields",aoguang:"Dragon King: slows",laojun:"Laojun: fire",queen:"Queen Mother: poison",nezha:"Li Jing: attacks",longevity:"Star of Longevity: crits"};
const sign=(wait,get,guests,event)=>({guests:guests||[],event:event||"",sign:{wait,get,guests:(guests||[]).map(g=>({icon:GUEST[g].icon,title:GUEST[g].title}))},label:wait.title,sub:get.title,icon:{glyph:"door",school:"radiant"}});
function fightNode(type,reward,guests,event){
  const[k,p]=reward.split(":"),P=PATRONS[p],g=P?{icon:"blessing",title:"New blessing",line:GOD[p]||P.name}:GET[k];
  const w=WAIT[type==="fight"&&S.index===ROOMS-1?"champion":type];
  return node(type,Object.assign({reward},sign(w===WAIT.fight&&legOf(S.region)>=3?Object.assign({},w,{line:"Four waves"}):w,g,guests,event)));
}
const kingNode=()=>{const last=legOf(S.region)===LASTLEG;return node("boss",Object.assign({last,reward:"boss"},sign({icon:"king",title:"King",line:BOSS[S.region]},last?GET.end:GET.king),{label:BOSS[S.region],sub:PLACE[S.region],icon:{glyph:KINGPIC[S.region][0],school:KINGPIC[S.region][1]}}))};
R.firstNode=()=>{S.index=0;return fightNode("fight","boon:"+pickPatron([]))};
/* patrons who already favour you come back a little more often */
const pickPatron=not=>wpick(GIVERS.filter(p=>!not.includes(p)),p=>1+Math.min(1.2,.45*S.boons.filter(b=>b.patron===p).length));
R.nextDoors=()=>{
  if(!S)return[];
  const at=NB.game&&NB.game.node;
  if(at&&at.type==="boss"){if(at.last)return[];S.region=ROAD[Math.min(LASTLEG,legOf(at.region)+1)];S.index=0;const n=fightNode("fight","boon:"+pickPatron([]));n.sign.wait=Object.assign({},WAIT.fight,{line:PLACE[S.region]});return[n]}
  S.index++;const i=S.index;
  if(i>=ROOMS)return[kingNode()];
  /* four fights a kingdom: behind the first and the third there is always a new blessing, the others mostly make what you have better */
  const n=NB.chance(.5)?2:3,out=[],ps=[],used={};
  const roll=()=>{
    const can=[["boon",1.05],["gear",used.gear?0:1.8],["gold",used.gold?0:1.1],["heart",used.heart?0:1.3],["larder",used.larder||vow("cold")?0:.8],["temper",used.temper||S.boons.filter(b=>!maxed(b)).length<2?0:.85],["oath",used.oath||S.oathIn===S.region||S.depth<3||!LIST.some(d=>d.patron==="oath"&&open(d))?0:1.1]];
    const k=wpick(can,x=>x[1])[0];if(k==="boon"){const p=pickPatron(ps);ps.push(p);return"boon:"+p}used[k]=1;return k;
  };
  for(let j=0;j<n;j++)out.push({type:"fight",reward:roll(),guests:[]});
  if(!ps.length&&i===2)out[0].reward="boon:"+pickPatron(ps);
  /* one hard door from the third fight on, only where the reward can be better */
  if(i>=1&&i<ROOMS-1&&(i===2||NB.chance(.35+.1*along()))){const l=out.filter(d=>!/gold|temper/.test(d.reward));if(l.length)NB.pick(l).type="elite"}
  /* who comes when the fight is won. The turtle and the pot wait before every king, a story behind one door after at most two fights */
  if(i===ROOMS-1)for(const d of out)d.guests=vow("cold")?["shop"]:["shop","rest"];
  else if(S.events<2&&(i===2&&!S.events||NB.chance(.35))){const ev=pickEvent();if(ev){S.events++;const d=NB.pick(out);d.guests=["event"];d.event=ev.id}}
  return NB.shuffle(out).map(d=>fightNode(d.type,d.reward,d.guests,d.event));
};
/* the visitors of a map that was just won: [{kind,icon,title,node}]. node goes to R.story and R.rewardFor like the maps of old */
R.guests=n=>!S||!n?[]:(n.guests||[]).map(k=>{const e=k==="event"?eventById(n.event):null;return{kind:k,icon:GUEST[k].icon,title:e?e.title:GUEST[k].name,node:Object.assign({},n,{type:k,reward:k,icon:e?e.icon:null})}});
NB.on("roomStart",e=>{if(!S||S.ended||!e.node)return;const n=e.node;if(n.leg===undefined&&n.region!==undefined)n.leg=legOf(n.region);setHard(n);levelUp();vowRoom(n);S.clean=true;if(n.region!==undefined&&n.region!==S.region)S.region=n.region;if(n.region!==S.evR){S.evR=n.region;S.events=0;S.shopIn=0;S.cookIn=0}if(n.reward==="oath")S.oathIn=n.region;
  const h=NB.hero;if(!h)return;if(S.ward)C.shield(h,S.ward);if(S.tollStart)C.charge(S.tollStart);if(!S.begun){S.begun=true;for(let i=0;i<2*vig("purse");i++)forage(wild(),1,h);const q=knows("startboon");for(let i=0;q&&i<q.v.a;i++){const l=LIST.filter(d=>GIVERS.includes(d.patron)&&d.min<2&&open(d));if(l.length){const b=addBoon(NB.pick(l).id,0);S.gifts.push({id:"b."+b.id,name:b.name,icon:b.icon,text:b.desc})}}}dishBuff()});

R.begin=id=>{
  shuffleRoad();
  S=R.state={classId:id,region:ROAD[0],index:0,depth:0,step:0,rooms:0,gold:0,boons:[],gear:{weapon:null,coat:null,charm:null},pantry:{},dish:null,cooked:0,time:0,kills:0,shards:0,found:0,deft:0,dealt:0,won:0,elites:0,kings:[],lessons:BD.active(id),gifts:[],gifted:false,level:R.levels.get(),record:false,
    bonus:{},events:0,evR:ROAD[0],shopIn:0,cookIn:0,seenEvents:[],lives:0,lifeHp:.35,goldMul:1,frac:0,vows:{},goals:[],clean:false,hurtBy:null,ended:false,hooks:null,sheets:[],use:[0,1,2,3,4,5].map(()=>({n:0,d:0}))};
  takeVows();gtold=[];S.lives=vig("breath");S.gold=60*vig("purse");
  beat0=0;beatEnd=-9;NB.difficulty={foeDmg:1,foeHp:1};buildHooks();listen();
};
const clock=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
const inPlace=i=>PLACE[i].replace("The ","the ");
/* how: "turned" when the player gave up from the pause menu (merit, no lesson). Everything is saved at once, before any screen opens */
R.end=(win,how)=>{
  if(!S)return{win:!!win,classId:NB.save.lastClass,title:"",lines:[],time:0,kills:0,depth:0,shards:0,sources:[],boons:[],gear:{}};
  if(S.summary)return S.summary;
  const turned=!win&&how==="turned",g=grow(),st=NB.save.stats,by=st.byClass[S.classId]=st.byClass[S.classId]||{runs:0,wins:0,best:0};
  S.ended=true;S.record=!turned&&st.runs>0&&S.depth>st.bestDepth;const m=pointsOf(!!win,turned),before=BD.points(S.classId);let opened=0;
  st.runs++;by.runs++;st.kills+=S.kills;if(win){st.wins++;by.wins++;if(S.level>=g.open&&g.open<LEVELS.max)opened=g.open=S.level+1}
  else if(!turned)g.deaths++;
  st.bestDepth=Math.max(st.bestDepth,S.depth);by.best=Math.max(by.best||0,S.depth);bsave().by[S.classId]=(bsave().by[S.classId]||0)+m.sum;g.road=null;NB.persist();
  const who=S.hurtBy&&S.hurtBy.name,full=win&&(mem().asked||asking()),line=win?full?"Eighty-one trials. The count is full.":"Eighty-one trials, for a moment. Then the ledger says eighty again.":turned?"You turned back at "+inPlace(S.region)+".":(who?"Beaten by "+who.replace(/^The /,"the "):"You fell")+" at "+inPlace(S.region)+".";
  return S.summary={win:!!win,turned,classId:S.classId,title:win?"Eighty-One":turned?"You Turned Back":"You Fell",lines:[line],
    time:S.time,kills:S.kills,depth:S.depth,region:S.region,place:PLACE[S.region],killer:who||"",gold:S.gold,shards:m.sum,sources:m.list,before,points:BD.points(S.classId),gained:m,record:S.record,lesson:false,level:S.level,rank:S.step+1,opened,deaths:g.deaths,cooked:S.cooked,count:win?81:80,run:st.runs,wins:st.wins,
    boons:S.boons.map(b=>({id:b.id,name:b.name,desc:b.desc,icon:b.icon,rarity:b.rarity,level:b.level,patron:b.patron,patronName:b.patronName,share:R.did(b)})),best:R.best(3).map(b=>({name:b.name,desc:b.desc,icon:b.icon,rarity:b.rarity,level:b.level,tag:b.patronName,share:R.did(b)})),gear:Object.assign({},S.gear)};
};

/* ---- memory of lines: the ones heard lately are skipped, also across runs ---- */
const mem=()=>NB.save.seen||(NB.save.seen={});
function recall(key,list){
  if(!list||!list.length)return null;if(list.length===1)return list[0];
  const s=mem(),r=Array.isArray(s[key])?s[key]:[],all=list.map((_,i)=>i),free=all.filter(i=>!r.includes(i)),i=NB.pick(free.length?free:all);
  s[key]=r.filter(x=>x!==i).concat(i).slice(-Math.max(1,Math.floor(list.length*.7)));return list[i];
}
const once=k=>{const s=mem();if(s[k])return false;s[k]=1;return true};

/* ================= builds: every journey gives points, every hero spends the whole total in an own way =================
   The heroes' files fill NB.builds[class]={skills:[Z,X,C],paths:[3],nodes:[24]} (src/solo/build-*.js). A node has the shape of a lesson:
   v:{a:[first rank, each further one]}, desc, mods, maxHp, on, tick; besides: change(ab,v,h) with slot, form:{KEY:patch}, start(h,v). */
const COMMON=[
 {id:"health",name:"Strong as an Ox",glyph:"heart",school:"verdant",max:3,v:{a:[32,32]},desc:"Gain {a#} health.",maxHp:v=>v.a},
 {id:"damage",name:"Heavy Hands",glyph:"fist",school:"steel",max:2,v:{a:[.08,.08]},desc:"Deal {a%} more damage.",mods(m,v){m.dmg+=v.a}},
 {id:"tough",name:"Thick Skin",glyph:"shield",school:"steel",max:2,v:{a:[.08,.07]},desc:"Take {a%} less damage.",on:{preDamage(e,v){if(e.tgt===NB.hero)e.amount*=1-v.a}}},
 {id:"supper",name:"Soup for the Road",glyph:"gourd",school:"verdant",max:2,v:{a:[.06,.06]},desc:"Heal {a%} of your health after every fight."},
 {id:"wick",name:"A Small Cloud",glyph:"cloud",school:"gale",max:1,v:{},desc:"Gain one more dash."},
 {id:"breath",name:"A Page Kept Back",glyph:"ledger",school:"radiant",max:1,v:{},desc:"Once per journey, get up again with 35% health."},
 {id:"startboon",name:"A Letter Ahead",glyph:"sutra",school:"radiant",max:1,v:{a:[1,1]},desc:"Start every journey with 1 random blessing."},
 {id:"cards4",name:"A Longer List",glyph:"beads",school:"glass",max:1,v:{},desc:"Choose from four blessings instead of three."},
 {id:"purse",name:"Full Sleeves",glyph:"bag",school:"radiant",max:1,v:{},desc:"Start with 60 silver and 2 ingredients."}
];
const GATE=[0,2,4,5,7,9,10,13],KEYS=["z","x","c"],CAP=30,SIDE=5;      /* points in a path before row 1, 2, 3 ... opens */
/* mastery: every point spent makes the hero stronger, whatever was learned with it. Part of the one sum in R.recalc; bonds are free and do not count */
R.mastery={dmg:.02,hp:.01};
const mastery=l=>{const n=l.reduce((a,q)=>a+(q.def.kind==="bond"?0:q.level),0);return{n,dmg:R.mastery.dmg*n,hp:R.mastery.hp*n}};
/* the builds in the save. v 2: a hero has only the points it earned itself (by). What all heroes shared before lies in old, the picks that belonged to it in oldHeroes:
   nothing is lost, and the options can switch it on again (useOld). While it is on, oldHeroes keeps the picks of the own points.
   Looked through once for every save that comes in, so an old, a new and a damaged one all work */
const whole=x=>Math.min(9999,Math.max(0,Math.floor(+x)||0)),plainObj=o=>o&&typeof o==="object"&&!Array.isArray(o)?o:{};
let seenB=null,told={};
function bsave(){
  let b=NB.save.build;if(b&&b===seenB)return b;b=NB.save.build=plainObj(b);seenB=b;told={};
  for(const k of["arts","heroes","by","oldHeroes"])b[k]=plainObj(b[k]);for(const c in b.by)b.by[c]=whole(b.by[c]);for(const c in b.heroes)b.heroes[c]=plainObj(b.heroes[c]);
  if(!(b.v>=2)){b.v=2;b.old=whole(b.points);b.points=0;if(b.old){b.oldHeroes=JSON.parse(JSON.stringify(b.heroes));b.moved=1}}
  b.old=whole(b.old);return b}
/* saves from before the builds: every level of a lesson and every step bought with merit became one shared point */
if(!NB.save.build){const g=grow(),n=Object.keys(g.lessons).reduce((a,k)=>a+Math.min(5,g.lessons[k]|0),0)+Object.values(NB.save.vigil||{}).reduce((a,x)=>a+(x|0),0)+(g.owed|0)+Math.floor((NB.save.shards|0)/50);NB.save.build={v:1,points:Math.min(CAP,n)}}
/* all nodes of a hero in one flat list; the three skills are nodes of their own */
const flat={};
function nodesOf(cls){
  const B=NB.builds[cls];if(flat[cls]&&flat[cls].src===B)return flat[cls];
  const l=[];l.src=B;l.by={};const put=n=>{n.max=n.max||1;n.icon=n.icon||{glyph:n.glyph,school:n.school};n.v=n.v||{};l.push(n);l.by[n.id]=n};
  if(B)(B.skills||[]).forEach((a,i)=>{if(a)put({id:KEYS[i],kind:"skill",slot:6+i,ab:a,get name(){return a.name},get desc(){return a.desc},icon:a.icon,max:1,v:{}})});
  for(const c of COMMON)put(Object.assign({kind:"common"},c));
  if(B)for(const n of B.nodes||[])put(Object.assign(n,{kind:"node"}));
  /* a bond: what a direction lends to the main one when it holds all the support points. Nobody buys it, it is simply there */
  if(B)(B.bonds||[]).forEach((n,i)=>{if(n)put(Object.assign(n,{kind:"bond",id:"bond"+i,path:i}))});
  return flat[cls]=l;
}
const spentIn=(cls,o=picks(cls))=>{let n=0;for(const k in o)n+=o[k];return n};
const picks=cls=>{const b=bsave().heroes,o=b[cls]||(b[cls]={}),l=nodesOf(cls);if(l.src)for(const k in o){const n=l.by[k];if(!n||!(o[k]>=1))delete o[k];else o[k]=Math.min(n.max,whole(o[k]))}
  /* once per save: a build that holds more than the hero owns, or breaks a rule that came later, is laid again along its strongest path, first what was chosen before */
  if(l.src&&!told[cls]){told[cls]=1;if(spentIn(cls,o)>Math.min(BD.cap(),BD.points(cls))||valid(cls,o)){const p=[0,1,2].sort((x,y)=>pathPts(cls,y,o)-pathPts(cls,x,o))[0];b[cls]={};BD.suggest(cls,p,o);return b[cls]}}
  return o};
const pathPts=(cls,p,o,below=99)=>nodesOf(cls).reduce((a,n)=>a+(n.kind==="node"&&n.path===p&&n.row<below?o[n.id]||0:0),0);
/* the direction with the most points is the main one, -1 without any */
const mainOf=(cls,o=picks(cls))=>{const w=[0,1,2].map(p=>pathPts(cls,p,o)),m=Math.max(...w);return m?w.indexOf(m):-1};
const bonded=(cls,p,o=picks(cls))=>pathPts(cls,p,o)>=SIDE&&mainOf(cls,o)!==p;
/* "" when this set of picks is allowed, else the reason */
function valid(cls,o){
  const l=nodesOf(cls);for(const n of l){if(n.kind!=="node"||!o[n.id])continue;
    if(pathPts(cls,n.path,o,n.row)<GATE[n.row-1])return n.name+" needs "+GATE[n.row-1]+" points above it.";
    if(n.need&&!o[n.need])return"This one needs the one above it.";
    if(n.pick&&l.some(q=>q!==n&&q.path===n.path&&q.pick===n.pick&&o[q.id]))return"You can choose only one of these two."}
  /* one direction is the main one, the others only support it */
  const w=[0,1,2].map(p=>pathPts(cls,p,o)).sort((x,y)=>y-x);if(w[1]+w[2]>SIDE)return"One direction is your main one. The other two can hold "+SIDE+" points together.";
  return"";
}
const BD=R.build={
  gate:GATE,common:COMMON,side:SIDE,main:cls=>mainOf(cls),
  /* every hero collects own points. The shared ones from older saves count only when the options say so */
  points:(cls=NB.save.lastClass)=>{const b=bsave();return(b.by[cls]||0)+(b.useOld?b.old:0)},
  shared:{old:()=>bsave().old,on:()=>!!bsave().useOld,set(v){const b=bsave(),q=b.heroes;if(!!v===!!b.useOld)return;b.useOld=!!v;b.heroes=b.oldHeroes;b.oldHeroes=q;told={};NB.persist();NB.emit("build",{})}},
  /* what the page shows as the hero's numbers: one basic blow and one attack of the right button as their texts say it, health, and the sum of the mastery. l: the lessons of a journey, else the picks */
  stats(cls,l=BD.active(cls)){const d=NB.classes[cls],m=C.baseMods(),M=mastery(l),F=NB.forms&&NB.forms[cls],no=(k,s)=>{const a=d.abilities[s],t=F&&F.moves&&!(a&&a.plain)&&F.moves[k]||a,q=/(?:for|:) (\d+)|(\d+) damage/.exec(t&&t.desc||"");return q?+(q[1]||q[2]):0};let hp=d.hp+Math.round(d.hp*M.hp);m.dmg+=M.dmg;
    if(typeof d.mods==="function")try{d.mods(m,NB.hero||{cls,def:d,vars:{}})}catch(x){}for(const q of l){if(q.def.mods)q.def.mods(m,q.v);if(q.def.maxHp)hp+=q.def.maxHp(q.v)}
    const at=(k,s)=>no(k,s)*Math.max(.2,m.dmg+m.slot[s]-1);return{light:at("L",0),heavy:at("H",1),hp:Math.round(hp),dmg:M.dmg,more:M.hp}},
  /* what comes next on the main direction: the first row that is still closed and the points it needs, free ones counted. Before the first point it is a new skill */
  next(cls){const l=nodesOf(cls),o=picks(cls),free=BD.free(cls),m=mainOf(cls,o);if(!l.src)return null;if(m<0){const n=l.find(q=>q.kind==="skill");return n?{names:[n.name],need:free?0:1}:null}
    for(let r=2;r<=GATE.length;r++){const k=GATE[r-1]-pathPts(cls,m,o,r);if(k>0)return{names:l.filter(n=>n.kind==="node"&&n.path===m&&n.row===r).map(n=>n.name),need:Math.max(0,k-free)}}return null},
  cap:()=>CAP+2*R.levels.open(),
  spent:cls=>spentIn(cls),
  free:cls=>Math.max(0,Math.min(BD.cap(),BD.points(cls))-spentIn(cls)),
  picks:cls=>Object.assign({},picks(cls)),
  /* why this node cannot take one more point; "" when it can */
  why(cls,id){const l=nodesOf(cls),n=l.by[id],o=Object.assign({},picks(cls));if(!n||n.kind==="bond")return"There is no such thing.";if((o[id]||0)>=n.max)return"Complete.";
    if(n.kind==="node"&&pathPts(cls,n.path,o,n.row)<GATE[n.row-1])return"Opens with "+GATE[n.row-1]+" points in this path.";
    if(n.kind==="node"&&n.need&&!o[n.need])return"This one needs the one above it.";
    o[id]=(o[id]||0)+1;const w=valid(cls,o);if(w)return w;
    if(BD.free(cls)<1)return spentIn(cls)>=BD.cap()?"You cannot spend more than "+BD.cap()+" points.":"You have no points left.";return""},
  add(cls,id){const w=BD.why(cls,id);if(w)return w;const o=picks(cls);o[id]=(o[id]||0)+1;NB.persist();NB.emit("build",{cls,id});return""},
  sub(cls,id){const o=picks(cls),q=Object.assign({},o);if(!q[id])return"Nothing to take back.";if(!--q[id])delete q[id];const w=valid(cls,q);if(w)return w;bsave().heroes[cls]=q;NB.persist();NB.emit("build",{cls,id});return""},
  reset(cls){bsave().heroes[cls]={};NB.persist();NB.emit("build",{cls})},
  /* all free points along one path: the skills first, then row by row; what is left goes to health, damage and the like, then into a second path */
  suggest(cls,path,want={}){const l=nodesOf(cls);for(let i=0;i<60&&BD.free(cls)>0;i++){const c=l.filter(n=>!BD.why(cls,n.id)),o=picks(cls),cm=l.reduce((a,n)=>a+(n.kind==="common"?o[n.id]||0:0),0),k=n=>(want[n.id]>(o[n.id]||0)?-10:0)+(n.kind==="skill"?0:n.kind==="node"&&n.path===path?1+(9-n.row)*.1:n.kind==="common"?cm<6?3:7:n.kind==="node"?6-pathPts(cls,n.path,o)*.2+(9-n.row)*.01:9);
      c.sort((a,b)=>k(a)-k(b));if(!c.length||k(c[0])>=9)break;const w=BD.add(cls,c[0].id);if(w)break}},
  view(cls){
    const l=nodesOf(cls),o=picks(cls),B=NB.builds[cls],one=n=>{const r=o[n.id]||0,t=k=>{const d=n.ab?n.ab.desc:n.desc,v=lessonV(n,k);return C.powText(typeof d==="function"?d(v,k):fill(d,v,null),cls,n.ab?0:n.slot)},why=BD.why(cls,n.id);
      return{id:n.id,name:n.name,icon:n.icon,kind:n.kind,row:n.row||0,path:n.path,pick:n.pick||"",slot:n.slot,skill:n.ab||null,rank:r,max:n.max,desc:t(Math.max(1,r)),next:r&&r<n.max?nowNext(t(r),t(r+1)):"",why,can:!why,open:n.kind!=="node"||pathPts(cls,n.path,o,n.row)>=GATE[n.row-1]&&(!n.need||!!o[n.need]),need:n.kind==="node"?GATE[n.row-1]:0,after:n.need||""}},main=mainOf(cls,o),side=[0,1,2].reduce((a,p)=>a+(p===main?0:pathPts(cls,p,o)),0);
    return{points:BD.points(cls),cap:BD.cap(),spent:spentIn(cls),free:BD.free(cls),main,side,sideMax:SIDE,skills:l.filter(n=>n.kind==="skill").map(one),common:l.filter(n=>n.kind==="common").map(one),
      paths:B?(B.paths||[]).map((p,i)=>Object.assign({},p,{spent:pathPts(cls,i,o),role:main<0?"":i===main?"main":"side",bond:l.by["bond"+i]?Object.assign(one(l.by["bond"+i]),{on:bonded(cls,i,o),need:SIDE}):null,nodes:l.filter(n=>n.kind==="node"&&n.path===i).sort((a,b)=>a.row-b.row).map(one)})):[]}},
  /* what the hero of this journey has: the shape hooks and recalc() want */
  active(cls){const l=nodesOf(cls),o=window.__B&&window.__B[cls]?BD.parse(cls,window.__B[cls]):picks(cls);return l.filter(n=>o[n.id]||n.kind==="bond"&&bonded(cls,n.path,o)).map(n=>({id:n.id,def:n,level:o[n.id]||1,v:lessonV(n,o[n.id]||1),name:n.name}))},
  /* tests: ["z","st1:2"], "all0" one whole path with the first of two picks, "all0b" with the second, "all" everything */
  parse(cls,list){const l=nodesOf(cls),o={};for(const q of list){const m=/^all([012])?(b)?$/.exec(q);if(m){for(const n of l){if(n.kind==="bond")continue;if(m[1]!==undefined?n.kind!=="node"||n.path!==+m[1]:0)continue;const two=n.pick?l.filter(x=>x.path===n.path&&x.pick===n.pick):[n];if(two[m[2]&&two[1]?1:0]===n)o[n.id]=n.max}continue}
      const[a,b]=String(q).split(":");if(l.by[a])o[a]=Math.min(l.by[a].max,+b||1);else NB.fail(new Error("no build node "+a+" for "+cls),"build")}return o},
  set(cls,list){bsave().heroes[cls]=BD.parse(cls,list);told[cls]=1;NB.emit("build",{cls})},
  /* called once by C.makeHero */
  apply(h){
    const a=S?S.lessons:[],F=NB.forms[h.cls];h.build={};for(const l of a)h.build[l.id]=l.level;
    for(const l of a)if(l.def.ab)h.abs[l.def.slot]=C.ownAb(l.def.ab,l.def.slot);
    for(const l of a){const d=l.def;try{if(d.change)d.change(h.abs[d.slot],l.v,h);
        if(d.form&&F){if(!h.forms){h.forms=Object.assign({},F);for(const k of["moves","fuse","arts"])h.forms[k]=Object.assign({},F[k])}
          for(const key in d.form)for(const k of["moves","fuse","arts"]){const old=h.forms[k][key];if(!old)continue;const p=typeof d.form[key]==="function"?d.form[key](old,l.v,h):d.form[key],n=Object.create(Object.getPrototypeOf(old),Object.getOwnPropertyDescriptors(old));for(const q in p)Object.defineProperty(n,q,{value:p[q],writable:true,configurable:true,enumerable:true});h.forms[k][key]=n}}
        if(d.start)d.start(h,l.v)}catch(x){NB.fail(x,"build "+l.id)}}
  },
  /* one point for a good deed on the road (stories) */
  bonus(n=1){if(S&&!S.ended){S.shards+=n;NB.emit("buildPoint",{n})}}
};
/* where the points of a journey come from. DEFT: perfect dodges, strikes back and broken elites for one point */
const DEFT=10;
function pointsOf(win,turned){
  const l=[],add=(id,label,n,count)=>{if(n>0)l.push({id,label,n,count:count||0})};
  if(!turned)add("out","For setting out",1);const k=S.kings.length;add("kings","Demon kings beaten",Math.ceil(k/2),k);add("deeds","Good deeds",Math.min(1,S.shards));add("arts","Perfect dodges, strikes back, broken elites",Math.min(1,S.found),S.deft);
  return{list:l,sum:l.reduce((a,x)=>a+x.n,0)};
}
/* a page closed on the road counts as turning back: what was earned so far is kept */
{const g=grow();if(g.road&&g.road.n>0){const n=g.road.p?g.road.n:Math.floor(g.road.n/50);const c=g.road.c||NB.save.lastClass||"warrior";bsave().by[c]=whole((bsave().by[c]||0)+n);g.cut=n}g.road=null}
bsave();
/* ---- vows: a harder road that a pilgrim chooses, and what heaven gives back for it. Every weight makes rare blessings and rare gear more likely (luck, see rollRarity).
   Kept in NB.save.vows, taken along at the start of a journey (S.vows). road: a vow that has no meaning in the endless mode and counts nothing there ---- */
const VOWLUCK=.08,VOWS=[
 {id:"thin",name:"A Thin Robe",glyph:"cloak",school:"steel",w:2,text:"You take 25% more damage."},
 {id:"fast",name:"Fasting",glyph:"bowl",school:"verdant",w:2,text:"Everything heals you only half as much."},
 {id:"guests",name:"Uninvited Guests",glyph:"mask",school:"hollow",w:2,road:1,text:"Almost every fight brings an elite foe."},
 {id:"hurry",name:"No Time for Tea",glyph:"hourglass",school:"gale",w:2,text:"Foes move and strike 20% faster."},
 {id:"kings",name:"The King Slept Well",glyph:"crown",school:"radiant",w:2,text:"Demon kings have 40% more health."},
 {id:"feet",name:"Tired Feet",glyph:"foot",school:"spirit",w:1,text:"Your dash takes twice as long to come back."},
 {id:"cork",name:"A Cork in the Gourd",glyph:"gourd",school:"rime",w:1,text:"Your ultimate charges half as fast."},
 {id:"purse",name:"An Empty Purse",glyph:"coin",school:"radiant",w:1,road:1,text:"You find only half the silver."},
 {id:"cold",name:"A Cold Pot",glyph:"pot",school:"ember",w:1,road:1,text:"No kitchen on the way. You sell what you would have cooked."}];
const vow=id=>!!(S&&S.vows&&S.vows[id]);
const vowSave=()=>NB.save.vows||(NB.save.vows={});
const vowWeight=(o,up)=>VOWS.reduce((a,v)=>a+(o&&o[v.id]&&!(up&&v.road)?v.w:0),0);
R.vowOn=vow;
R.vows={list:VOWS,max:vowWeight(VOWS.reduce((o,v)=>(o[v.id]=1,o),{})),
  open:()=>NB.save.stats.runs>0,on:id=>!!vowSave()[id],count:()=>VOWS.filter(v=>vowSave()[v.id]).length,weight:()=>vowWeight(vowSave()),
  toggle(id){const o=vowSave();if(o[id])delete o[id];else o[id]=1;NB.persist();return!!o[id]},none(){NB.save.vows={};NB.persist()},
  /* share of rewards that are Rare or better at the start of the road */
  rare:(w=R.vows.weight())=>rareAt(w*VOWLUCK),
  now:()=>S&&S.vows?VOWS.filter(v=>vow(v.id)&&!(S.heaven&&v.road)):[]};
const rareAt=l=>.015+.05*l+.08+.14*l;
function takeVows(){S.vows=R.vows.open()?Object.assign({},vowSave()):{}}
/* called at the end of R.recalc */
function vowMods(m,h){
  m.luck+=VOWLUCK*vowWeight(S.vows,S.heaven);if(vow("fast"))m.heal*=.5;if(vow("purse"))S.goldMul*=.5;h.dashMul=vow("feet")?2:1;h.tollMul=vow("cork")?.5:1;
}
/* called right after setHard and levelUp for every room */
function vowRoom(n){const D=NB.difficulty;if(!D)return;if(vow("guests"))D.eliteChance=.9;if(vow("hurry"))D.foeSpeed=(D.foeSpeed||1)*1.2;if(vow("kings")&&n.type==="boss")D.foeHp*=1.4}
NB.on("preDamage",e=>{if(e.tgt===NB.hero&&vow("thin")&&!S.ended)e.amount*=1.25});

/* ---- powers of gear that the book opens ---- */
const GP=(slot,goal,d)=>POWER[slot].push(Object.assign({goal},d));
GP("weapon","arts",{id:"exercise",name:"It Likes the Exercise",glyph:"hammer",school:"ember",v:{a:[.02,.012],b:[.3,.18]},desc:"Every fight you win with it adds {a%} damage, up to {b%}.",say:"It was a paperweight for nine hundred years. It does not want to talk about it.",on:{roomClear(e,v,b){if(isFight(e.node))b.wins=(b.wins||0)+1},preDamage(e,v,b){if(mine(e)&&b.wins)e.amount*=1+Math.min(v.b,v.a*b.wins)}}});
GP("weapon","king40",{id:"loudnames",name:"Names on the Blade",glyph:"rune",school:"radiant",up:"a",v:{a:[.3,.18]},desc:"Deal {a%} more damage to elites and demon kings.",say:"There is room for one more, if he has a short name.",on:{preDamage(e,v){if(mine(e)&&(e.tgt.boss||e.tgt.elite))e.amount*=1+v.a}}});
GP("coat","dishes",{id:"soupstain",name:"There Is Soup on It",glyph:"bowl",school:"verdant",v:{a:[.05,.03]},desc:"Every fight you win heals {a%} of your health.",say:"The stain has the shape of the road so far.",on:{roomClear(e,v){if(isFight(e.node)&&!e.node.last)mend(v.a)}}});
GP("coat","dodge",{id:"littlebells",name:"Sewn With Little Bells",glyph:"bell",school:"gale",v:{a:[700,420]},desc:"After a perfect dodge or a strike back, foes near you take {a#} damage and are stunned.",say:"Nobody has ever been surprised by him. Somehow it still works.",on:{perfect(e,v,b){this.strikeBack(e,v,b)},strikeBack(e,v,b){const h=NB.hero;if(!ready(b,1.2))return;blast(b,h.x,h.z,3.6,v.a,"gale",{ring:true,on:t=>put(t,"stun",{dur:1})});sfx("bellSmall")}}});
GP("charm","pacts",{id:"halfmooncake",name:"Half a Mooncake",glyph:"moon",school:"radiant",v:{a:[.45,.15]},desc:"After your ultimate, {a%} of the next one is ready at once.",say:"The other half is on the moon. She is keeping it for somebody.",on:{ability(e,v,b){if(e.a.ult)C.after(.1,()=>as(b,()=>charge(v.a*100)))}}});
GP("charm","king4",{id:"introduction",name:"A Letter of Introduction",glyph:"book",school:"glass",v:{a:[8,-2]},desc:"Every {a} seconds one of your skills becomes Struck True.\n"+TRUE81,say:"It says very kind things about somebody else.",tick(dt,v,b){const h=NB.hero;if(b.at===undefined||b.at-NB.time>v.a)b.at=NB.time+v.a;if(NB.time>=b.at&&light())b.at=NB.time+v.a}});

/* ---- the book of goals. Each line opens one blessing or one power of gear for all heroes. n: how much is asked, now(): how far it is ---- */
const cnt=k=>bk().n[k]||0;
const GOALS=[
 {id:"king1",text:"Beat a demon king.",n:1,now:()=>cnt("kings"),gift:"extrachair"},
 {id:"unhurt",text:"Win 20 fights without losing health.",n:20,now:()=>cnt("unhurt"),gift:"catchbasket"},
 {id:"dodge",text:"Dodge perfectly or strike back 60 times.",n:60,now:()=>cnt("dodge"),gift:"littlebells"},
 {id:"interrupt",text:"Interrupt 40 foes.",n:40,now:()=>cnt("interrupt"),gift:"chinup"},
 {id:"deflect",text:"Hit back 100 shots.",n:100,now:()=>cnt("deflect"),gift:"seatakes"},
 {id:"crits",text:"Land 5 critical hits in a row, 100 times.",n:100,now:()=>cnt("crits"),gift:"secondwind"},
 {id:"shop",text:"Buy 25 things from the turtle.",n:25,now:()=>cnt("bought"),gift:"icestairs"},
 {id:"dishes",text:"Cook 8 different dishes.",n:8,now:()=>Object.keys((NB.save.seen||{}).cooked||{}).length,gift:"soupstain"},
 {id:"pacts",text:"Take 5 pacts.",n:5,now:()=>cnt("pacts"),gift:"halfmooncake"},
 {id:"vow3",text:"Beat a demon king with 3 vows.",n:1,now:()=>cnt("vow3"),gift:"habit"},
 {id:"king12",text:"Beat 12 demon kings.",n:12,now:()=>cnt("kings"),gift:"pagodadrop"},
 {id:"arts",text:"Break the armour of 12 foes.",n:12,now:()=>cnt("broken"),gift:"exercise"},
 {id:"king4",text:"Beat a demon king with 4 different heroes.",n:4,now:()=>Object.keys(bk().by).length,gift:"introduction"},
 {id:"road",text:"Walk the whole road west.",n:1,now:()=>NB.save.stats.wins,gift:"oxfire"},
 {id:"heaven",text:"Stay in heaven for 10 minutes.",n:10,now:()=>{const s=NB.heaven&&NB.heaven.save(),l=s&&s.best?Object.values(s.best).map(b=>b.time||0):[],r=S&&S.heaven;return Math.floor(Math.max(0,r&&r.t||0,...l)/60)},gift:"fusefire"},
 {id:"vow5",text:"Beat 3 demon kings in one journey with 5 vows.",n:3,now:()=>cnt("vow5"),gift:"nobodyleaves"},
 {id:"king40",text:"Beat 40 demon kings.",n:40,now:()=>cnt("kings"),gift:"loudnames"},
 {id:"all13",text:"Beat a demon king with all 13 heroes.",n:13,now:()=>Object.keys(bk().by).length,gift:"bothhands"}];
/* n: counters, by: heroes who have beaten a king, done: lines that are full, see: full ones the player has not looked at yet */
function bk(){
  let b=NB.save.book;if(b&&b.n&&b.by&&b.done&&b.see)return b;b=NB.save.book={v:1,n:{},by:{},done:{},see:{}};
  /* an older save: what can be read from it counts. A king stands behind every fifth room */
  const st=NB.save.stats;for(const c in st.byClass){const q=st.byClass[c],k=Math.floor((q.best||0)/(ROOMS+1));if(k>0){b.by[c]=1;b.n.kings=(b.n.kings||0)+Math.max(k,ROAD.length*(q.wins||0))}}
  return b;
}
const goalOf=id=>GOALS.find(g=>g.id===id),bookHas=id=>!!bk().done[id];
let gtold=[];
function bookCheck(){
  const b=bk();let any=false;
  for(const g of GOALS){if(b.done[g.id])continue;let n=0;try{n=g.now()}catch(x){NB.fail(x,"goal "+g.id)}if(n<g.n)continue;b.done[g.id]=1;b.see[g.id]=1;any=true;gtold.push(g.id);if(S&&S.goals)S.goals.push(g.id)}
  if(any)NB.persist();return any;
}
function note(k,n=1){const b=bk();b.n[k]=(b.n[k]||0)+n;bookCheck()}
/* the name, picture and text of what a line opens */
const GEARW={weapon:"Weapon",coat:"Robe",charm:"Charm"};
function giftInfo(g){
  const d=BOONS[g.gift];if(d)return{name:d.name,icon:{glyph:d.glyph,school:d.school},from:PATRONS[d.patron].name,desc:fill(d.desc,valuesOf(d,d.min,1)),short:brief(d,valuesOf(d,d.min,1)).short||""};
  for(const s in POWER){const p=POWER[s].find(q=>q.id===g.gift);if(p){const v={};for(const x in p.v)v[x]=scaled(p,x,p.v[x][0]);return{name:p.name,icon:{glyph:p.glyph,school:p.school},from:GEARW[s],desc:fill(p.desc,v),short:brief(p,v).short||""}}}
  return{name:"",icon:{glyph:"rune",school:"steel"},from:"",desc:"",short:""};
}
R.book={goals:GOALS,has:bookHas,check:bookCheck,note,
  view:()=>{bookCheck();const b=bk();return GOALS.map(g=>({id:g.id,text:g.text,n:g.n,now:b.done[g.id]?g.n:Math.min(g.n,g.now()),done:!!b.done[g.id],fresh:!!b.see[g.id],gift:giftInfo(g)}))},
  unseen:()=>{bookCheck();return Object.keys(bk().see).length},seen(){bk().see={};NB.persist()},
  /* lines filled on this journey, for the last page */
  journey(){bookCheck();const l=(S&&S.goals||[]).map(id=>({text:goalOf(id).text,gift:giftInfo(goalOf(id))}));if(S)S.goals=[];gtold=[];return l}};
/* in the endless mode every minute is a new fight for the gifts that speak of one, and a king who falls there is a king */
R.freshFight=()=>fire("roomStart",{node:NB.game.node},/^(willowdew|tippedvase|catchbasket|notyet|earlybird|lotusbroth)$/);R.book.king=()=>{if(!S)return;bk().by[S.classId]=1;note("kings")};
/* a full line is gtold when nobody is fighting */
function bookTell(){if(!gtold.length||!S||S.heaven)return;for(const id of gtold.splice(0))NB.emit("goal",{text:goalOf(id).text,gift:giftInfo(goalOf(id))})}
/* called by the listener of roomClear once a fight is won */
function bookRoom(n){
  if(n.type==="boss"){const b=bk();b.by[S.classId]=1;const v=R.vows.now().length;if(v>=3)b.n.vow3=1;if(v>=5)b.n.vow5=Math.max(b.n.vow5||0,S.kings.length);note("kings")}
  if(S.clean)note("unhurt");C.after(1.2,bookTell);
}
for(const k of["perfect","strikeBack"])NB.on(k,()=>{if(S&&!S.ended)note("dodge")});
NB.on("deflect",()=>{if(S&&!S.ended)note("deflect")});
NB.on("interrupt",e=>{if(S&&!S.ended&&foe(e.ent))note("interrupt")});
NB.on("critChain",e=>{if(S&&!S.ended&&e.last)note("crits")});
NB.on("break",e=>{if(S&&!S.ended&&foe(e.ent))note("broken")});

/* ---- story events, after episodes of the novel. own = a line for the hero who has been here before ---- */
const giftOf=(p,q)=>{const l=LIST.filter(d=>d.patron===p&&open(d)&&d.min<=q);return l.length?NB.pick(l):null};
const joke=(c,t)=>{c.flavour=t;return c};
/* the price, then the gift in its own words */
const giftPick=(title,lead,p,q,glyph,pay)=>{
  const d=giftOf(p,q),sc=PATRONS[p].school;if(!d)return plain(title,lead+" Gain "+NB.n(30)+" max health.",glyph,sc,"maxhp",()=>{pay();bonus("maxHp",30)},2);
  return plain(title,lead+"\nGain "+d.name+":\n"+fill(d.desc,valuesOf(d,q,1)),glyph,sc,"boon",()=>{pay();addBoon(d.id,q);sfx("boon")},q,PATRONS[p].name)};
const foodPick=(title,lead,m,glyph,school,extra)=>{const k=Object.keys(m)[0];return plain(title,(lead?lead+"\n":"")+"Gain "+foodText(m)+" for cooking.",glyph||k,school||FOOD[k].school,"food",()=>{forageAll(m);extra&&extra()},1,"Ingredients")};
const gearPick=(title,it)=>{const g=gearChoice(it),a=g.apply;g.title=title+": "+g.title;g.desc="Lose 15% of your health. Gain:\n"+g.desc;g.apply=()=>{hurt(.15);a()};return g};
/* the first good deed on the road gives a build point, later ones health */
const deed=()=>{if(S&&S.shards){bonus("maxHp",12);return}if(R.build&&R.build.bonus)R.build.bonus(1)},DEED=()=>S&&S.shards?"Gain "+NB.n(12)+" max health.":"Gain 1 build point.";
const EVENTS=[
 {id:"swapgourd",title:"A Gourd That Holds the Sky",icon:{glyph:"gourd",school:"radiant"},region:[6],text:["n:Two small demons carry a red gourd that holds a thousand people. They would like to know what yours holds. Yours is a hair, painted red. You say that it holds the sky."],
  own:{monk:"h:I had the sky put out for half an hour, that time. They did me a favour, up there. I still owe them.",warlock:"h:The sky is not on my list. I looked."},
  make:()=>[joke(gearPick("Swap Gourds",makeGear("charm",{rarity:2})),"They run off, delighted."),joke(plain("Show Them How It Works","Start every room with 10% ultimate charge.","gourd","radiant","stat",()=>bonus("toll",10),2),"Somebody up there has to pull a very large curtain."),joke(plain("Tell Them the Truth","Heal 30% of your health.","peach","spirit","heal",()=>mend(.3),0),"They cry a little, and share their lunch.")]},
 {id:"litter",title:"Grandmother Is Coming to Dinner",icon:{glyph:"fan",school:"glass"},region:[6],text:["n:Two demons are fetching their masters' old grandmother, a fox of nine tails, in a sedan chair. She has been told that there will be monk. One of the bearers has a bad back."],
  own:{monk:"h:I went as the grandmother. I had to bow to nobody, all evening. It was wonderful.",priest:"h:I am the dinner, I believe."},
  make:()=>[joke(plain("Take Over One End","Lose 10% of your health. "+DEED(),"fist","steel","point",()=>{hurt(.1);deed()},2),"She is heavier than her chair."),joke(giftPick("Ride in Her Place","Lose 15% of your health.","queen",2,"mask",()=>hurt(.15)),"The bearers say that you have lost weight."),joke(foodPick("Pack Her a Supper","",{peach:1,honey:1}),"She eats it on the spot, and goes home.")]},
 {id:"princehunt",title:"The Prince Goes Hunting",icon:{glyph:"bow",school:"gale"},region:[3],text:["n:A prince rides up with three thousand men and no hare. He says that his father has been polite for three years. He finds it suspicious."],
  own:{monk:"h:I was the hare, last time. I let him nearly get me.",priest:"h:Somebody should tell him gently. Not Wukong."},
  make:()=>[joke(gearPick("Ride With Him",makeGear("weapon",{rarity:2})),"You are the only one who falls off."),joke(plain("Show Him the White Jade","Gain "+NB.n(26)+" max health.","crown","rime","maxhp",()=>bonus("maxHp",26)),"He holds it for a long time."),joke(foodPick("Share the Royal Lunch","",{ginger:2,tofu:1}),"Three thousand men, one basket.")]},
 {id:"goldpill",title:"One Grain of Gold",icon:{glyph:"gourd",school:"ember"},region:[3],text:["n:Laojun has one pill left that brings back the dead. He counts it twice. He looks at your sleeves, then counts it again."],
  own:{monk:"h:I was only going to look at it. With my mouth."},
  make:()=>[joke(giftPick("Ask Him Nicely","Lose 12% of your health.","laojun",2,"flame",()=>hurt(.12)),"It takes four hours."),joke(plain("Pretend to Swallow It","50% chance to heal fully.\nIf not, lose 15% of your health.","gourd","ember","gamble",()=>{if(NB.chance(.5)){mend(1);banner("He Panics","He gives you two, so that you will give one back.")}else{hurt(.15);banner("He Does Not Panic","He has met monkeys.")}}),"It worked once."),joke(plain("Sweep the Furnace",DEED(),"brush","steel","point",deed,2),"Nobody ever offers.")]},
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
  make:()=>[joke(giftPick("Sit Down in Their Place","Lose 20% of your health.","guanyin",2,"lotus",()=>hurt(.2)),"The river will be so pleased."),joke(foodPick("Eat the Offerings","",{tofu:2,honey:1}),"Somebody should."),plain("Send Them Home by Boat","Heal 10% of your health. "+DEED(),"lantern","radiant","point",()=>{mend(.1);deed()},2)]},
 {id:"well",title:"The King in the Well",icon:{glyph:"crown",school:"rime"},region:[3],text:["n:A king lies at the bottom of the well. He has been there three years and would like to go home. He is not light."],
  own:{warrior:"h:They told me there was treasure down here. They always tell me that."},
  make:()=>[gearPick("Carry Him Up",makeGear(NB.pick(["coat","charm"]),{rarity:2})),joke(plain("Borrow the Pearl From His Mouth","Gain 6% critical chance.","orb","rime","stat",()=>bonus("crit",.06),2),"He says he was not using it."),plain("Close the Lid, Kindly","Heal 30% of your health.","door","spirit","heal",()=>mend(.3),0)]},
 {id:"crossing",title:"The Stone at the Crossing",icon:{glyph:"turtle",school:"rime"},region:[0],when:()=>toldN()>=6,text:["n:There is a stone at the old crossing. Somebody has scratched a line in it for every day since you went over. All the lines are neat."],
  make:()=>[joke(plain("Count Them",DEED(),"sutra","steel","point",()=>{deed();mem().counted=1},2),"You lose your place twice, and start again."),plain("Scratch One More","Gain "+NB.n(28)+" max health.","mountain","rime","maxhp",()=>bonus("maxHp",28),2),joke(plain("Sit Where He Sits","Heal 45% of your health.","turtle","spirit","heal",()=>mend(.45)),"You can see the whole road from here.")]},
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
  make:()=>{const l=[joke(plain("Take the Blank Ones",DEED(),"sutra","spirit","point",deed,2),"They are very restful."),plain("Read One Aloud","Start every room with 10% ultimate charge.","gourd","radiant","stat",()=>bonus("toll",10),2)];l.unshift(S.gold>=45?plain("Hand Over the Bowl","Pay 45 silver. Deal 12% more damage.","coin","radiant","stat",()=>{S.gold-=45;bonus("dmg",.12)},2):plain("Complain to the Management","Lose 20% of your health. Deal 9% more damage.","fist","ember","stat",()=>{hurt(.2);bonus("dmg",.09)},2));return l}},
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
  make:()=>[joke(plain("Write Yourself In","50% chance to gain "+NB.n(38)+" max health.\nIf not, lose "+NB.n(12)+" max health.","brush","hollow","gamble",()=>{if(NB.chance(.5)){bonus("maxHp",38);banner("Accepted","Nobody ever checks the margins.")}else{bonus("maxHp",-12);banner("Smudged","You feel a birthday go.")}}),"Nobody ever checks the margins."),joke(plain("Hand It In",DEED(),"ledger","steel","point",deed,2),"There is a form."),joke(plain("Fold It Into a Crane","Cooldowns are 4% shorter.","wing","hollow","stat",()=>bonus("cdr",.04)),"It flies better than it reads.")]},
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
const WHO={e:["The Old Earth God","earthgod"],w:["The Old White Turtle","turtle"],f:["The King of Miraculous Answers","goldfish"],b:["The Bull Demon King","bull"],y:["Yellow Brows","yellowbrows"],k:["The Green Lion","greenlion"],c:["The Hundred-Eyed Lord","hundredeyes"],a:["The Azure Lion","azurelion"],o:["The White Elephant","whiteelephant"],r:["The Golden-Winged Roc","goldenroc"],i:["Silver Horn","silverhorn"],d:["Gold Horn","goldhorn"],x:["The Other Monkey King","macaque"],q:["The Queen of the Women's Kingdom","liangqueen"],s:["The Lady of the Lute Cave","scorpionlady"],m:["Sun Wukong","monk"],g:["Guanyin","guanyin"],
 W:[HERO.monk,"monk"],B:[HERO.warrior,"warrior"],S:[HERO.paladin,"paladin"],T:[HERO.priest,"priest"],F:[HERO.mage,"mage"],L:[HERO.rogue,"rogue"],E:[HERO.hunter,"hunter"],J:[HERO.warlock,"warlock"]};
const speak=(list,cls,title)=>(list||[]).filter(Boolean).map(q=>{const k=q[0],t=q.slice(2);if(k==="h")return{who:heroName(cls),text:t,portrait:cls};if(k==="n")return{who:title||"",text:t,portrait:null};return{who:WHO[k][0],text:t,portrait:WHO[k][1]}});
const INTRO=["e:West is that way. Two boys with horns, a king in a well, a river, a country without husbands, one monkey too many, a fire, a false temple, a lot of string. They never stand in the same order twice. Then a hill I don't talk about. Eighty trials you've done. There's one left.","e:If you fall, you'll wake up here by the pot. I'll keep it warm. I'm good at waiting next to people."];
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
  any:["n:The gate is open. It has been open since there was nobody left to shut it.","h:Last hill. People say that there's always another one. There isn't. This is it.","n:A board by the road says: forty-seven thousand on patrol. Somebody has counted them, and added a tick.","h:Up there is the last king. Then another one. Then another one.","n:Feathers are falling. Each one is as long as a boat."]},
 {monk:"h:Two boys who used to fan a furnace. They dropped three mountains on me, once. I was carrying one of them at the time.",warrior:"h:They hung me up in a cave to dry, with salt. I heard them talk about the sauce.",paladin:"h:They left me tied to a post here. It was a good knot. I have used it since.",priest:"h:They are only children who left home. I will say so, if I can say it quickly.",
  mage:"h:A fan, a gourd, a bottle, a rope and a sword. My neighbours used to borrow things like that, and never bring them back.",rogue:"h:A mountain with a flat top. Somebody has put the lid on something.",hunter:"h:Two runaways from the furnace house. Nobody in heaven has reported them missing. That is the odd part.",warlock:"h:If anybody up here calls your name, do not answer. I know how that sort of list works.",
  deathknight:"h:A flat top is good for landing. That is how you know that somebody is waiting there.",demonhunter:"h:They tied me up in the yard here, next to the kitchen. I could smell the ginger. I kept very still, like a horse.",evoker:"h:Two boys who took what they liked from home and ran off. I'd like to be cross with them. I'm not in a position to be.",
  druid:"h:There is a cave with a nice pond in front of it, and not one flower pot. Two boys living alone. You can tell.",shaman:"h:Five treasures, and all of them borrowed. In my day a wizard had a table and a loud voice.",
  any:["n:A small demon goes by with a drum and a flag. He is reading out the portraits of five pilgrims, and the nose is wrong on all of them.","h:West. It starts uphill, of course.","n:There are recipes pinned to the trees. Somebody has corrected the salt.","h:If you hear your name, keep quiet. That's all I ask.","n:Three mountains stand in a row where the map shows one."]},
 {monk:"h:My own mountain. My own waterfall. And somebody is sitting in my own chair, with my own face on.",warrior:"h:Two of him. I have trouble with one. I'd like to go home now.",paladin:"h:He beat the Master and took the bags. I carry those bags. I did not believe it for one moment.",priest:"h:I sent him away, and I was wrong. Then he came back and struck me, and that was not him. I should have known by the bow.",
  mage:"h:Two of them. I asked the heavens for a little peace, and this is what they send.",rogue:"h:A copy. A very good one. I take a professional interest.",hunter:"h:I have caught this monkey once. Nobody said anything about a spare.",warlock:"h:Two monkeys, one page, and he crossed that page out himself. I have no idea what to write.",
  deathknight:"h:From up here the two are the same. Down there, too. I will ask the one who does not laugh.",demonhunter:"h:I carried the Master for fourteen years. The one who hit him has no idea how to hold a bridle.",evoker:"h:I've fought him, and he cheats. If one of them fights fair, that's the wrong one.",druid:"h:Good trees. Good water. Peaches the size of my head. I would fight over it, too.",shaman:"h:One of them is a fake. I do not judge. It is a hard trade.",
  any:["n:Little monkeys salute as you go by. Half of them salute the wrong way round, to be on the safe side.","h:If he waves at me, I'm waving back at neither.","n:The peaches are ripe. A sign says that they belong to the king. Somebody has added: which one?","h:Look at the ears. Everybody forgets to look at the ears.","n:Behind the waterfall two voices are arguing. It is the same voice."]},
 {monk:"h:They nearly married the Master off, last time. I've never seen him walk so fast.",warrior:"h:A whole country of ladies, and I had a tummy ache. That's my life in one line.",paladin:"h:I fetched the water that put it right. It was a long way. Nobody spilled any.",priest:"h:She offered me a kingdom, and she meant it kindly. I have never told anybody how long it took me to say no.",
  mage:"h:A country that runs on time, with clean streets. I see that nobody's husband is in charge of it.",rogue:"h:They looked straight at me and said that I was too thin. Nobody has been so rude and so kind in years.",hunter:"h:Do not drink from the river, Xiaotian. I mean it. I am not explaining puppies to my uncle.",warlock:"h:Births, very many. Weddings, none. The columns do not usually look like this.",
  deathknight:"h:They stare at the wings. It is not fear. One of them asked who does my feathers.",demonhunter:"h:The horse was told to wait outside, last time. So I missed all of it. I hear that there was cake.",evoker:"h:Everybody here wants to know whether I have eaten, and where my mother is.",druid:"h:Such gardens. Somebody prunes with love. Mind the borders.",shaman:"h:Ladies, good evening. I am a wizard. No? Nobody? As you wish.",
  any:["n:Every window opens at once. Somebody calls out that there is a man in the street. Somebody else calls out that it is only a pilgrim.","h:Whatever you do, don't drink the river.","n:A notice at the gate: weddings on the first and the fifteenth. Volunteers are thanked in advance.","h:Lovely country. Everybody here has better armour than I do.","n:Somewhere above the town a lute plays. The guards put wax in their ears, politely, and march on."]}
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
  beaten:["a:You again? The roof is still off, from last time.","r:I did say that we should move."]},
 {monk:["i:Pilgrim Sun! Is that you?","h:Who is asking?","i:Oh, very good. Last time you said yes."],
  warrior:["i:The one with the ears! We kept a jar for you.","h:What was in the jar?","i:Nothing, yet."],
  paladin:["d:You were most patient on the post. We told everybody so.","h:I was thinking.","d:About us? How kind."],
  priest:["i:Reverend! We have kept your place. It is the warm one, in the middle.","h:Does your master know where you are?","d:We left a note."],
  mage:["d:A lady with a fan! We have one, too. Ours sets fire to things.","h:Then you are holding it the wrong way round."],
  rogue:["i:There is hardly anything on this one, brother.","d:Soup, then."],
  hunter:["h:In the name of the Jade Emperor, put back what you took.","i:All five?","h:I was told of four."],
  warlock:["i:Judge Cui!","h:I have called a great many names in my time. I never once answered to mine."],
  deathknight:["i:You have eaten something that was not washed.","h:Two apricots.","d:We only take what is already in a jar. It is safer."],
  demonhunter:["i:The horse! Brother, the horse can talk.","h:I could talk last time. You never asked me anything.","d:We asked if you were tender."],
  evoker:["d:You are a child, too. Whose are you?","h:It's a long story. Does anybody know that you're out here?","i:Does anybody know that you are?"],
  druid:["i:A bear! Those take two days.","h:Two days for what?","d:On a low fire. With plums."],
  shaman:["i:Our master is a real one. He has a furnace.","h:I had a certificate.","d:From whom?","h:From me."],
  any:[["i:Do come in. Mind the pot.","h:Is that pot for me?","i:Only if you fit."],["d:We are two simple boys from a good furnace.","i:The best furnace.","d:We only borrowed the treasures."],["i:May I ask your name? It is for the gourd."],["d:First you marinate. Then you say grace. We were very well brought up."]],
  beaten:["i:You were in the gourd, last time. You said you had melted.","h:I was being polite.","d:We thought it was very good manners."]},
 {monk:["m:Who are you?","h:I'm Sun Wukong. Who are you?","x:I am Sun Wukong. Who are they?"],
  warrior:["m:Pigsy! Tell him which one is me!","h:The one who's rude to me.","x:Fat fool.","m:Useless lump.","h:Oh, that's no help at all."],
  paladin:["x:The bags are mine now. I shall fetch the scriptures myself.","h:You have packed them wrong."],
  priest:["m:Master, it wasn't me.","x:Master, it wasn't me.","h:One of you bowed first. I will remember which."],
  mage:["m:Sister-in-law!","x:Sister-in-law!","h:I am going to fan both of you, and see which one comes back to complain."],
  rogue:["x:You know what it is to wear a face that isn't yours.","h:I do. You have to give it back clean."],
  hunter:["m:Ask the dog! The dog knows me!","h:The hound says that one of you smells of peaches, and the other one smells of listening."],
  warlock:["h:Only one of you is written down.","m:I crossed that out!","x:So did I!","h:Now I know that one of you is lying, and that both of you are tiresome."],
  any:[["m:That's a fake!","x:That's a fake!","n:One of them has six ears."],["x:I heard you coming three kingdoms ago.","h:Then you had time to tidy up."],["m:Hit him! No, him!","x:Hit him! No, him!"],["x:I can do everything that he can do.","h:Can you be sorry?","x:I can sound sorry."]],
  beaten:["x:I heard that you would come back. I hear everything.","h:Did you hear how it ended?","x:I stopped listening."]},
 {monk:["s:The monkey. You had a headache for two days, last time.","h:You stung me on the head. I have been in a furnace. The furnace was more comfortable."],
  warrior:["s:And your lip? Has it gone down?","h:It took a week. I couldn't even eat. You're a cruel woman."],
  paladin:["s:You are the one who waited outside with the bags.","h:Somebody has to. I heard everything. You play very well."],
  priest:["s:Reverend. The table is laid, and the candles are lit. I asked so nicely.","h:You did. And I said no so nicely. I am told that this is called a conversation."],
  mage:["s:Princess. At last, somebody who knows how to dress.","h:The robe is good. It is a pity about the tail."],
  rogue:["s:What cheekbones.","h:They are all cheekbones, dear."],
  hunter:["h:You stung the Buddha on the thumb. There is a note about it in heaven.","s:He pushed me away in the middle of a sutra. I was listening."],
  warlock:["h:Scorpion. You ought to have been a comb by now, or a brooch.","s:You have a charming way with ladies, clerk."],
  any:[["s:Do sit. There is meat, and there is bean paste, and there is me.","h:The bean paste, please."],["s:They sent you to fetch the groom? He has hardly touched his soup."],["s:Even heaven rubs its thumb when it hears my name.","h:Which thumb?","s:The left one."],["s:I only wanted some company at dinner.","h:You could have asked.","s:I did. Then I picked him up."]],
  beaten:["s:It was a rooster, last time. I will not discuss it.","h:Cock-a-doodle.","s:I said that I will not discuss it."]}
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
 6:["e:They called your name, and you said yes. Everybody says yes, dear. It's how we were brought up.","e:You've a mountain on your shoulder. Only a small one. Hold still.","e:Those two used to mind a fire, up there. Nobody ever told them that they did it well."],
 7:["e:Two of him. I fed one of them for five hundred years, and I still had to look twice.","e:The one with the soup spoon was ours. I'd have told you, if you'd asked.","e:They all want to be the monkey. Nobody ever wants to be under the mountain."],
 8:["e:You didn't drink from the river? Good. Sit down anyway. Slowly.","e:She's a good queen, that one. It's only that she'd laid the table already.","e:That sting! Put your hand in the soup. No, the other soup."],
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
/* a few words when the Lute Cave or the Water-Curtain Cave is quiet again: the first time, then any */
const AFTER={
 7:[["m:Took you long enough. I was hitting him the whole time.","n:Under the golden bowl something small sighs. It has six ears, and for once there is nothing to hear."],["m:Next time, look at the ears."],["m:Peach? Go on. It's my mountain. I checked."]],
 8:[["q:The wedding is off, then. It was a good cake. Take a slice for the road.","q:Tell him that the door is open. He will not come. Tell him anyway."],["q:My guards say that you fight well. From them, that is a love letter."],["q:The lute is quiet. I almost miss it. Safe journey, pilgrim."]]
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
const HEARTH=["e:Pick a log. They're all good logs. That one's a crocodile.","e:Boots by the fire, soup on the table.","e:Off you go, then. West. Your nose always points that way when you wake up.","e:I've bowls for eight. I've always had bowls for eight. I just didn't use to have the eight."];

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
  if(key==="after"){const g=rg===2&&FETCHED[cls];if(rg>6&&AFTER[rg])return w(once("after."+rg)?AFTER[rg][0]:NB.pick(AFTER[rg].slice(1)));return g&&once("fetched."+cls)?w(g):[]}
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
R.audit={EARTH,COOK,FULL,QUIET,HEARTH,LEDGER,LEDGER2,ASK,INTRO,serve,LIST,EVENTS,POWER,PATRONS,DISHES,FOOD,BANTER,MEET,REGION,REST,SHOP,TELL,HOME,WIN,offer,valuesOf,fill,forage,kitchenReward,speak};
/* inner names for the files that add heroes and kingdoms */
(NB.kit=NB.kit||{}).run={get scaled(){return scaled},get dishV(){return dishV},get credit(){return credit},get as(){return as},get lit0(){return lit0},get ADJ(){return ADJ},get ASK(){return ASK},get B(){return B},get BANTER(){return BANTER},get BLOW(){return BLOW},get BOONS(){return BOONS},get BOSS(){return BOSS},get C(){return C},get CHAIN0(){return CHAIN0},get CHARMS(){return CHARMS},get COATS(){return COATS},get COOK(){return COOK},get DISHES(){return DISHES},get EARTH(){return EARTH},get EV(){return EV},get EVENTS(){return EVENTS},get FARAID(){return FARAID},get FLAVOUR(){return FLAVOUR},get FOOD(){return FOOD},get FULL(){return FULL},get GIVERS(){return GIVERS},get GROWS(){return GROWS},get HARD(){return HARD},get HEARTH(){return HEARTH},get HERO(){return HERO},get HOME(){return HOME},get INTRO(){return INTRO},get KIND(){return KIND},get LEDGER(){return LEDGER},get LEDGER2(){return LEDGER2},get LEVELS(){return LEVELS},get LIST(){return LIST},get MEET(){return MEET},get NATURAL(){return NATURAL},get NUMS(){return NUMS},get O(){return O},get OF(){return OF},get PATRONS(){return PATRONS},get PLACE(){return PLACE},get POWER(){return POWER},get QUIET(){return QUIET},get R(){return R},get REGION(){return REGION},get REST(){return REST},get ROOMS(){return ROOMS},get S(){return S},get SHOP(){return SHOP},get SLOT(){return SLOT},get STAT(){return STAT},get SUB(){return SUB},get TELL(){return TELL},get TELLAT(){return TELLAT},get TRUE81(){return TRUE81},get WEAPON(){return WEAPON},get WHO(){return WHO},get WIN(){return WIN},get abId(){return abId},get addBoon(){return addBoon},get afar(){return afar},get ails(){return ails},get amtOf(){return amtOf},get andList(){return andList},get area(){return area},get asking(){return asking},get banner(){return banner},get basket(){return basket},get basketPicks(){return basketPicks},get beat0(){return beat0},get beatEnd(){return beatEnd},get blast(){return blast},get bonus(){return bonus},get boonChoice(){return boonChoice},get boonReward(){return boonReward},get bossReward(){return bossReward},get buildHooks(){return buildHooks},get burns(){return burns},get canCook(){return canCook},get cap(){return cap},get chills(){return chills},get clock(){return clock},get coinT(){return coinT},get compare(){return compare},get crane(){return crane},get crits(){return crits},get cut(){return cut},get cutId(){return cutId},get depth(){return depth},get direct(){return direct},get dishBuff(){return dishBuff},get dishById(){return dishById},get dishChoice(){return dishChoice},get dishDown(){return dishDown},get dishFights(){return dishFights},get dishText(){return dishText},get echo(){return echo},get endDish(){return endDish},get eventById(){return eventById},get eventReward(){return eventReward},get fightNode(){return fightNode},get fill(){return fill},get fire(){return fire},get foe(){return foe},get foodIcon(){return foodIcon},get foodPick(){return foodPick},get foodText(){return foodText},get forage(){return forage},get forageAll(){return forageAll},get formOf(){return formOf},get fx(){return fx},get gearChoice(){return gearChoice},get gearPick(){return gearPick},get giftOf(){return giftOf},get giftPick(){return giftPick},get gold(){return gold},get goldFor(){return goldFor},get goldPick(){return goldPick},get grow(){return grow},get harvest(){return harvest},get has(){return has},get healPick(){return healPick},get heavyEnd(){return heavyEnd},get heroName(){return heroName},get hint(){return hint},get hit(){return hit},get hurt(){return hurt},get inPlace(){return inPlace},get isFight(){return isFight},get isSkill(){return isSkill},get joke(){return joke},get kitchenReward(){return kitchenReward},get knows(){return knows},get l(){return l},get lessonV(){return lessonV},get levelInfo(){return levelInfo},get levelUp(){return levelUp},get light(){return light},get lightEnd(){return lightEnd},get listen(){return listen},get makeGear(){return makeGear},get maxed(){return maxed},get mem(){return mem},get mend(){return mend},get mine(){return mine},get missN(){return missN},get missing(){return missing},get n(){return n},get node(){return node},get noteRoad(){return noteRoad},get nowNext(){return nowNext},get num(){return num},get offer(){return offer},get once(){return once},get own(){return own},get owned(){return owned},get pantryList(){return pantryList},get pantryN(){return pantryN},get pickEvent(){return pickEvent},get pickPatron(){return pickPatron},get plain(){return plain},get put(){return put},get ready(){return ready},get readyOn(){return readyOn},get recall(){return recall},get rollRarity(){return rollRarity},get sayOf(){return sayOf},get serve(){return serve},get setHard(){return setHard},get sfx(){return sfx},get shopStock(){return shopStock},get show(){return show},get sip(){return sip},get skillOf(){return skillOf},get slotOf(){return slotOf},get slowIds(){return slowIds},get slowed(){return slowed},get speak(){return speak},get src(){return src},get stacks(){return stacks},get standUp(){return standUp},get statText(){return statText},get toldN(){return toldN},get toll(){return toll},get trueHit(){return trueHit},get upChoice(){return upChoice},get ups(){return ups},get valuesOf(){return valuesOf},get venoms(){return venoms},get vig(){return vig},get wards(){return wards},get wild(){return wild},get wpick(){return wpick},get FETCHED(){return FETCHED}};
})();
