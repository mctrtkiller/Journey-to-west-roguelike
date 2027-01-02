/* The Eighty-First Trial: every map sounds like itself. A bed (what never stops: water, wind, steam, people far away) and a few single sounds at places and random times.
   One line per map in PLACES, key: number of the kingdom + id of the map. Before the bar the beds, behind it the single sounds:
     bed[~speed][@where][:dB]        name*seconds[@where][:dB]     seconds: how often in the middle
     where: name of a thing that stands in the room (NB.room.props), or x,z as share of the room (.5 is the edge), or "out" beyond the edge (nothing written means the same)
   A map without a line takes the line of its kind (3shop, 3boss) and then the line of its kingdom (3). Between fights it is heard, in the fight it steps back. */
"use strict";
(function(){
NB.placeSounds=function(kit){
  const{min,max,sin,cos,exp,pow,floor,abs,sqrt,PI,rr,hz,T,N,W,M,K,P,creak,gong,pluck,blow,thump,click,links,shards,bubbles,hpf,lpf,peak,drive,knocks,thud,crackle,throat,filt,STONE,PLATE,GLASS,WOOD,SKIN,CLAY,COIN,seam,per,rate}=kit,TAU=2*PI,out={},E={h:30,d:1};
  /* ---- beds: loops in stereo, both sides painted anew */
  const bed=(k,f,o={})=>{out["b_"+k]=[Object.assign({dur:8,ch:2,loop:1,sr:24000,win:2.5},o),chs=>chs.forEach((c,i)=>f(c,i))]},S1=(c,a,f,o)=>seam(c,a,t=>N(t,f,Object.assign({},E,o)));
  /* many small things: n per second, painter gets the time */
  const many=(c,n,f)=>{const L=c.length/rate();for(let i=0;i<n*L;i++)f(rr(0,L-.4))};
  bed("river",c=>{S1(c,.6,260,{type:"lp",am:.4,ar:.21});S1(c,.35,620,{q:.7,am:.5,ar:.37});S1(c,.12,2300,{q:.6,am:.5,ar:.29});many(c,7,t=>bubbles(c,1,.05,.5,t,190,420))});
  bed("brook",c=>{S1(c,.3,900,{q:.7,am:.4,ar:.5});S1(c,.16,3000,{q:.6,am:.4,ar:.7});many(c,26,t=>bubbles(c,1,.03,rr(.2,.7),t,420,1150))});
  bed("lap",c=>{S1(c,.4,210,{type:"lp",am:.8,ar:.25});S1(c,.22,760,{q:.8,am:1,ar:.25});many(c,1.3,t=>{thump(c,rr(95,140),rr(.2,.6),.05,t);bubbles(c,3,.16,.5,t,210,520)})});
  bed("fall",c=>{S1(c,.8,190,{type:"lp",am:.15,ar:.6});S1(c,.6,900,{q:.5,am:.12,ar:.9});S1(c,.4,3600,{q:.5,am:.14,ar:.7})});
  bed("rain",c=>{S1(c,.3,4800,{q:.5,am:.2,ar:.13});S1(c,.5,3300,{dust:420,q:1.2,keep:1});S1(c,.22,520,{type:"lp"});many(c,5,t=>M(c,rr(700,1500),WOOD,{at:t,d:.012,amp:rr(.2,.7)}))});
  bed("umbrella",c=>{S1(c,.16,4200,{q:.5});many(c,42,t=>M(c,rr(420,980),SKIN,{at:t,d:rr(.008,.018),amp:rr(.15,.8)}))},{dur:6});
  bed("wind",c=>{S1(c,.55,330,{q:1.1,am:.8,ar:.21});S1(c,.22,930,{q:2.6,am:.95,ar:.34});S1(c,.2,150,{type:"lp",am:.5,ar:.16})});
  bed("high",c=>{S1(c,.5,520,{q:1.6,am:.8,ar:.17});S1(c,.28,1500,{q:4,am:.95,ar:.27});S1(c,.1,2700,{q:6,am:1,ar:.13})});
  bed("reeds",c=>{S1(c,.4,3900,{q:.7,am:.85,ar:.31});S1(c,.25,2100,{q:.8,am:.9,ar:.23});S1(c,.2,5200,{dust:60,q:1.4,keep:1});S1(c,.14,260,{type:"lp",am:.6,ar:.2})});
  bed("leaves",c=>{S1(c,.35,2700,{q:.6,am:.8,ar:.27});S1(c,.35,3600,{dust:90,q:1.3,keep:1});S1(c,.16,420,{q:.8,am:.7,ar:.19})});
  bed("sand",c=>{P(c,"mOc1",{from:rr(.3,.9),r:1.25,hp:1500,amp:.4,h:6});S1(c,.5,240,{q:.9,am:.7,ar:.24});S1(c,.3,3300,{q:.9,am:.9,ar:.31})});
  bed("fire",c=>{S1(c,.6,240,{type:"lp",am:.5,ar:7.3});S1(c,.26,700,{q:.7,am:.6,ar:4.1});S1(c,.6,2400,{dust:26,q:1.3});S1(c,.4,1100,{dust:12,q:1.8})});
  bed("furnace",c=>{S1(c,.9,120,{type:"lp",am:.35,ar:1.1});S1(c,.35,410,{q:1.4,am:.5,ar:2.3});S1(c,.3,1800,{dust:14,q:1.4})});
  bed("steam",c=>{S1(c,.4,5200,{type:"hp",am:.7,ar:.33});S1(c,.25,2400,{q:.9,am:.8,ar:.21});many(c,6,t=>bubbles(c,1,.05,.35,t,140,320))});
  bed("boil",c=>{many(c,30,t=>bubbles(c,1,.03,rr(.3,1),t,130,460));S1(c,.12,3600,{q:.6});S1(c,.3,170,{type:"lp"})},{dur:5});
  bed("crowd",c=>{for(let k=0;k<11;k++){const f=rr(190,520),a=rr(2.4,4.6);S1(c,.24,f,{q:5,am:1,ar:a});S1(c,.13,f*rr(2.6,4),{q:4,am:1,ar:a})}S1(c,.14,420,{q:.6})});
  bed("monks",c=>{for(const m of[38,38.08,45,50])seam(c,.3,t=>T(t,hz(m)*rr(.997,1.003),{type:1,h:30,vib:.004,vr:rr(3,5),am:.55,ar:rr(.9,1.3)}));lpf(c,480);S1(c,.05,900,{q:3,am:.9,ar:2.2})});
  bed("night",(c,i)=>{for(const[f,p,a]of i?[[4350,.93,.5],[3900,1.31,.3]]:[[4180,.81,.5],[5000,1.13,.25]])for(let t=rr(0,.3);t<c.length/rate()-.3;t+=p*rr(.96,1.04))for(let k=0;k<4;k++)T(c,f,{at:t+k*.036,a:.006,h:.008,d:.007,amp:a});S1(c,.16,300,{type:"lp",am:.5,ar:.2})});
  bed("cicada",c=>{S1(c,.5,5100,{q:7,am:.9,ar:52,});S1(c,.3,6300,{q:9,am:.85,ar:71});S1(c,.1,900,{q:.7,am:.6,ar:.2})});
  bed("cave",c=>{S1(c,.8,120,{type:"lp",am:.4,ar:.17});S1(c,.2,430,{q:6,am:.8,ar:.13});S1(c,.06,2600,{q:.8,am:.5,ar:.3})});
  bed("flags",c=>{S1(c,.4,310,{q:.9,am:.8,ar:.27});for(const[f,a]of[[520,5.3],[760,6.9],[1300,8.1]])S1(c,.34,f,{q:1.2,am:1,ar:a*rr(.95,1.05)});many(c,1.5,t=>N(c,1500,{at:t,d:.02,amp:rr(.5,1.4),q:.7}))});
  bed("bees",c=>{for(const f of[183,197,226,241])seam(c,.16,t=>T(t,f*rr(.99,1.01),{type:1,h:30,vib:.03,vr:rr(1.2,3),am:.5,ar:rr(.3,.8)}));hpf(c,260);lpf(c,2600);S1(c,.1,3000,{q:.8,am:.7,ar:.3})});
  bed("stones",c=>{S1(c,.8,160,{type:"lp",am:.7,ar:.75});S1(c,.4,820,{dust:260,q:1.1,am:.8,ar:.75,keep:1});S1(c,.16,1900,{q:.8,am:.9,ar:.75});for(let t=.2;t<7.6;t+=1.333)creak(c,{at:t+rr(0,.05),dur:.22,r0:28,r1:46,f:330,amp:.35})},{dur:8});
  bed("worms",c=>{S1(c,.7,3400,{dust:190,q:1.6});S1(c,.5,1700,{dust:120,q:1.8});S1(c,.1,2600,{q:.7,am:.5,ar:.4})});
  bed("hollow",c=>{S1(c,.7,176,{q:13,am:.6,ar:.14});S1(c,.35,352,{q:18,am:.8,ar:.21});S1(c,.12,1240,{q:20,am:.9,ar:.11})});
  bed("bowls",c=>{for(const[f,a]of[[98,1],[98.6,.8],[147.4,.6],[196.9,.45],[294,.22],[417,.12]])per(c,f*rr(.998,1.002),a*.3,.6,1);S1(c,.05,1600,{q:.6})});
  bed("far",c=>{S1(c,.4,190,{type:"lp",am:.7,ar:.4});many(c,1.2,t=>{thump(c,rr(60,80),.8,.09,t);N(c,340,{at:t,d:.06,amp:.4,q:.8})});for(let k=0;k<6;k++)S1(c,.14,rr(260,700),{q:4,am:1,ar:rr(2,4)});lpf(c,900)});
  bed("cloud",c=>{S1(c,.4,620,{q:.7,am:.7,ar:.13});for(const m of[62,69,74])seam(c,.09,t=>T(t,hz(m)*rr(.998,1.002),{h:30,vib:.003,vr:4,am:.7,ar:rr(.12,.2)}));S1(c,.1,4600,{q:.7,am:.8,ar:.19})});
  /* ---- single sounds: two or three takes each */
  const one=(k,dur,n,f,o={})=>{out["p_"+k]=[Object.assign({rr:1,roots:[60,61,62].slice(0,n),dur,win:.12,sr:32000},o),([b],_,m)=>f(b,m-60)]};
  const sing=(b,o)=>{const{at=0,dur=.2,f=180,g=f,v=[500,1100],w=v,amp=1,air=.08}=o,S=rate(),i0=floor(at*S),n=min(b.length-i0,floor(dur*S)),A=filt("bp",5),B=filt("bp",7);let p=0;for(let i=0;i<n;i++){const u=i/n;if(!(i&31)){A.set(v[0]+(w[0]-v[0])*u);B.set(v[1]+(w[1]-v[1])*u)}p+=(f+(g-f)*u)*(1+.012*sin(TAU*5.5*i/S))/S;p%=1;const y=(p<.5?sin(PI*p/.5):0)-.32+rr(-1,1)*air;b[i0+i]+=(A.run(y)+.5*B.run(y))*sin(PI*pow(u,.6))*amp}};
  one("drip",.7,3,(b,v)=>{T(b,[900,1250,680][v],{g:[1700,2100,1350][v],k:.02,a:.002,d:.03,amp:1});T(b,[1700,2100,1350][v]*.5,{at:.09,d:.05,amp:.2})});
  one("plop",.5,3,(b,v)=>{T(b,[230,300,180][v],{g:[620,760,430][v],k:.05,a:.004,d:.05});N(b,1400,{d:.02,amp:.3,q:.7});bubbles(b,4,.2,.35,.08,300,700)});
  one("splash",1,2,b=>{N(b,900,{g:2600,k:.1,a:.01,d:.14,q:.6});N(b,3600,{a:.02,d:.2,amp:.5,q:.7});bubbles(b,9,.5,.5,.1,260,700)});
  one("pour",2.2,2,b=>{N(b,1100,{a:.2,h:1.1,d:.2,amp:.5,q:.8,am:.4,ar:11});for(let i=0;i<34;i++)bubbles(b,1,.02,.6,.1+i*.045,rr(300,420)+i*9,rr(480,620)+i*14)});
  one("creak",1.1,3,(b,v)=>{creak(b,{dur:[.5,.75,.36][v],r0:[26,18,40][v],r1:[58,34,90][v],f:[430,340,560][v]});creak(b,{at:[.62,.85,.5][v],dur:.2,r0:60,r1:30,f:390,amp:.5})});
  one("boat",1.6,2,(b,v)=>{creak(b,{dur:.9,r0:12,r1:26,f:[240,200][v]});thud(b,86,.7,.09,1);M(b,190,WOOD,{at:1,d:.06,amp:.5});bubbles(b,4,.3,.3,1.05,240,500)});
  one("rope",1,2,(b,v)=>{creak(b,{dur:.7,r0:[70,95][v],r1:[130,60][v],f:700,amp:.8});N(b,2400,{a:.2,h:.2,d:.1,amp:.07,q:1})});
  one("chain",1.1,2,b=>{links(b,18,.7,.7,0,1700,3900);W(b,{dur:.7,f:[220,520,260],amp:.2})});
  one("crow",1.3,3,(b,v)=>{for(let i=0;i<[2,3,1][v];i++)throat(b,rr(500,560),430,.2,[1100,900,1900,1600],1,{at:i*.34,am:.55,ar:62,air:.4});hpf(b,500)});
  one("heron",.8,2,(b,v)=>{throat(b,[330,380][v],240,.28,[900,700,1700,1300],1,{am:.8,ar:47,air:.6});hpf(b,400)});
  one("gull",1.4,2,(b,v)=>{for(let i=0;i<3;i++)T(b,1500-i*90,{at:i*.3+v*.04,g:950,k:.12,type:2,a:.02,h:.06,d:.04,amp:.5});lpf(b,3200);hpf(b,700)});
  one("frog",.7,3,(b,v)=>{const f=[165,210,130][v];for(let i=0;i<[7,5,9][v];i++)M(b,f*4,CLAY,{at:i*.038,d:.012,amp:sin(PI*(i+1)/10)});T(b,f,{type:2,a:.03,h:.2,d:.04,am:1,ar:26,amp:.3});lpf(b,2400)});
  one("bird",1.2,3,(b,v)=>{const p=[[3100,3600,2900],[2500,2500,3300,3000],[3900,3200,3900,3200,2600]][v];p.forEach((f,i)=>T(b,f*.8,{at:i*.13,g:f,k:.025,a:.008,h:.03,d:.02,vib:.02,vr:26,amp:.7}))});
  one("cuckoo",1.2,2,(b,v)=>{const f=[640,590][v];blow(b,f,{dur:.2});blow(b,f*.8,{at:.33,dur:.34});lpf(b,1800)});
  one("owl",1.6,2,(b,v)=>{const f=[350,320][v];blow(b,f,{dur:.22,from:.9});blow(b,f*.97,{at:.5,dur:.16});blow(b,f*.95,{at:.72,dur:.55});lpf(b,900);N(b,500,{a:.1,h:.8,d:.2,amp:.03})});
  one("cock",1.9,2,(b,v)=>{const q=1+.06*v;[[0,.16,560,700],[.2,.14,760,760],[.38,.2,700,900],[.62,.75,980,640]].forEach(([at,du,f,g])=>sing(b,{at,dur:du,f:f*q,g:g*q,v:[1500,2900],w:[1200,2600],air:.22}))});
  one("coo",1.1,2,(b,v)=>{for(const[t,d]of[[0,.18],[.24,.5]])T(b,[420,390][v],{at:t,g:370,k:.2,a:.04,h:d*.6,d:.05,am:.7,ar:24});lpf(b,900)});
  one("monkey",1,3,(b,v)=>{for(let i=0;i<[6,4,9][v];i++)sing(b,{at:i*.095+rr(0,.03),dur:rr(.05,.09),f:rr(520,900),g:rr(700,1100),v:[1300,2600],air:.3,amp:rr(.5,1)});if(v===1)sing(b,{at:.5,dur:.34,f:760,g:1250,v:[1400,2700]})});
  one("kettle",1.7,2,(b,v)=>{for(let i=0;i<11;i++)M(b,rr(1500,1750),PLATE,{at:i*.12+rr(0,.05),d:.03,amp:rr(.2,.8)});N(b,4200,{a:.3,h:.8,d:.2,amp:.3,type:"hp"});if(v)T(b,1900,{a:.5,h:.6,g:2150,k:.6,d:.1,amp:.12})});
  one("puff",1.2,2,b=>{N(b,2600,{g:1500,k:.4,a:.06,h:.2,d:.22,q:.6});N(b,5200,{type:"hp",a:.03,h:.15,d:.18,amp:.5});thump(b,70,.4,.08)});
  one("pop",.5,3,(b,v)=>{bubbles(b,[3,5,2][v],.2,1,0,110,240);T(b,90,{g:200,k:.04,d:.05,amp:.6})});
  one("spark",.6,3,(b,v)=>{crackle(b,1,.1,0,2600,260);for(let i=0;i<[3,2,5][v];i++)click(b,rr(.6,1.4),rr(0,.3),rr(1600,3200));thump(b,160,.5,.03)});
  one("shuttle",.9,2,(b,v)=>{W(b,{dur:.24,f:[600,1900,1100],amp:.5});M(b,[430,460][v],WOOD,{at:.25,d:.03});M(b,210,WOOD,{at:.52,d:.05,amp:1.1});thump(b,110,.6,.05,.52)});
  one("lute",2.6,3,(b,v)=>{const l=[[62,65,69,67],[74,72,69,65,67],[57,62,64,62]][v];l.forEach((m,i)=>P(b,"mLu"+[3,4,5,6,7][i%5],{at:i*.27+(i>2?.2:0),r:pow(2,(m-[59.03,62.1,67.02,71.01,74.04][i%5])/12),d:.6,amp:rr(.7,1)}))});
  one("harp",3,2,(b,v)=>[[62,66,69,74,78],[81,78,74,69]][v].forEach((m,i)=>P(b,"mHa4",{at:i*.19,r:pow(2,(m-70.05)/12),d:1,amp:.8})));
  one("flute",3,2,(b,v)=>{let t=0;for(const[m,d]of[[[74,.5],[77,.3],[79,1]],[[81,.4],[79,.4],[74,1.1]]][v]){P(b,"mXi4",{at:t,r:pow(2,(m-77.95)/12),a:.05,h:d*.7,d:.12,amp:.8});t+=d}});
  one("murmur",1.5,3,(b,v)=>{const f=[118,150,205][v];let t=0;for(let i=0;i<6;i++){const d=rr(.09,.2);sing(b,{at:t,dur:d,f:f*rr(.92,1.12),g:f*rr(.86,1.05),v:[rr(330,680),rr(900,1900)],w:[rr(330,680),rr(900,1900)],air:.12,amp:rr(.5,1)});t+=d+rr(.02,.09)}lpf(b,2400)});
  one("laugh",1.4,2,(b,v)=>{for(let i=0;i<6;i++)sing(b,{at:i*.17,dur:.12,f:[150,132][v]*(1.15-i*.05),g:120,v:[680,1150],air:.3,amp:1-i*.11})});
  one("giggle",1,3,(b,v)=>{for(let i=0;i<[5,4,7][v];i++)sing(b,{at:i*.105,dur:.075,f:[430,480,520][v]*(1.18-i*.045),g:400,v:[760,1900],air:.3,amp:1-i*.1})});
  one("hum",2.4,2,(b,v)=>{let t=0;for(const m of[[69,72,74,72],[74,72,69,67]][v]){sing(b,{at:t,dur:.62,f:hz(m-.3),g:hz(m),v:[340,950],air:.05});t+=.56}lpf(b,1900)});
  one("chant",2.4,2,(b,v)=>{for(let i=0;i<7;i++)sing(b,{at:i*.31,dur:.29,f:[98,92][v],v:[rr(320,560),rr(800,1400)],air:.05});lpf(b,1300)});
  one("cough",.8,2,(b,v)=>{for(const t of[0,.26]){N(b,900,{at:t,a:.008,d:.05,amp:1,q:.9});sing(b,{at:t,dur:.1,f:[130,170][v],g:95,v:[600,1100],air:.8})}});
  one("horn",2.8,2,(b,v)=>{const f=[92,110][v];T(b,f*.93,{g:f,k:.12,type:1,a:.25,h:1.5,d:.18,vib:.004,vr:4});T(b,f*2,{type:1,a:.3,h:1.4,d:.15,amp:.3});lpf(b,700);lpf(b,1100)});
  one("drum",1.2,3,(b,v)=>{for(const t of[[0],[0,.34],[0,.17,.34]][v])P(b,"bd1",{at:t,r:1.1,amp:t?.7:1});lpf(b,700)});
  one("bell",5,2,(b,v)=>{P(b,"mTb1",{r:[.5,.445][v],lp:1500,h:1,d:1.7});M(b,[73,65][v],[[1,1,1],[2.02,.6,.7],[2.9,.35,.4]],{d:1.8,beat:.005,amp:.4})},{win:.4});
  one("chime",3.2,2,(b,v)=>{P(b,v?"mWc2":"mWc1",{r:.8,from:v?0:rr(0,1),a:.05,h:1.6,d:.6,lp:5200})});
  one("ironbell",1.4,3,(b,v)=>{gong(b,[1150,1290,1020][v],{d:.35,bend:0});M(b,2600,PLATE,{d:.05,amp:.3})});
  one("wings",1,2,(b,v)=>{for(let i=0;i<[6,9][v];i++)W(b,{at:i*[.11,.075][v],dur:.1,f:[320,900,420],pk:.3,q:.8,amp:1-i*.09})});
  one("flag",.9,3,b=>{for(let i=0;i<5;i++)N(b,rr(500,1500),{at:i*.09+rr(0,.05),a:.004,d:.022,amp:rr(.4,1),q:.6});W(b,{dur:.6,f:[260,700,300],amp:.4})});
  one("rock",1.6,3,b=>{let t=0;for(let i=0;i<8;i++){M(b,rr(260,700),CLAY,{at:t,d:.02,amp:1-i*.1});thump(b,rr(100,180),.4,.03,t);t+=rr(.06,.24)}N(b,900,{a:.05,d:.3,amp:.12,dust:60})});
  one("ice",1.6,3,(b,v)=>{const f=[2600,1900,3300][v];T(b,f,{g:[190,140,240][v],k:.028,d:.12,a:.001});T(b,f*.7,{at:.02,g:[260,200,330][v],k:.05,d:.2,amp:.4});N(b,3200,{d:.012,amp:.6})});
  one("groan",2.4,2,(b,v)=>{creak(b,{dur:1.5,r0:9,r1:24,f:[170,140][v]});T(b,[85,70][v],{g:[62,96][v],k:.7,a:.4,h:.6,d:.25,vib:.03,vr:2.4,amp:.5});T(b,1400,{at:1.5,g:170,k:.03,d:.1,amp:.6})});
  one("swing",1.9,2,(b,v)=>{creak(b,{dur:.42,r0:80,r1:150,f:[980,1060][v],amp:.7});creak(b,{at:.95,dur:.42,r0:140,r1:70,f:[860,930][v],amp:.7})});
  one("bee",1.8,2,(b,v)=>{T(b,[215,240][v],{g:[190,205][v],k:.5,type:1,a:.6,h:.3,d:.25,vib:.03,vr:7});hpf(b,300);lpf(b,2800)});
  one("paper",.9,3,b=>{for(let i=0;i<3;i++)W(b,{at:i*.2+rr(0,.06),dur:rr(.1,.2),f:[1400,rr(2800,4600),2000],q:.8,amp:rr(.5,1)});N(b,4200,{dust:240,d:.2,amp:.4})});
  one("coin",.8,2,b=>{for(let i=0;i<4;i++)M(b,rr(2700,3500),COIN,{at:i*.09+rr(0,.03),d:.1,amp:rr(.4,.9)})});
  one("jar",.8,3,(b,v)=>{M(b,[310,420,265][v],CLAY,{d:.09});M(b,[760,980,640][v],GLASS,{d:.05,amp:.3});if(v)M(b,390,CLAY,{at:.16,d:.05,amp:.5})});
  one("cup",.9,2,(b,v)=>{M(b,[1900,2250][v],GLASS,{d:.09,amp:.7});M(b,[1700,2040][v],GLASS,{at:.13,d:.06,amp:.4})});
  one("dog",1,2,(b,v)=>{for(const t of v?[0,.24,.5]:[0,.3])throat(b,300,170,.09,[700,500,1500,1100],1,{at:t,am:.4,ar:40,air:.5})});
  one("wolf",3,2,(b,v)=>{T(b,[330,300][v],{g:[520,460][v],k:.25,a:.2,h:1.2,d:.35,vib:.012,vr:4.6});T(b,[660,600][v],{g:[1040,920][v],k:.25,a:.25,h:1,d:.3,amp:.2});lpf(b,1500)});
  one("fruit",.7,3,(b,v)=>{thud(b,[120,95,140][v],1,.05);N(b,2200,{d:.05,amp:.3,q:.7});if(v===1)thud(b,110,.4,.04,.2)});
  one("inhale",3,2,(b,v)=>{W(b,{dur:2.6,f:[180,[900,700][v],260],pk:.8,q:1.4,wob:.1,wr:9});T(b,70,{g:120,k:1,a:1.2,h:.7,d:.1,amp:.3})});
  one("lion",1.8,2,(b,v)=>{throat(b,[72,64][v],50,1,[420,300,900,600],1,{am:.8,ar:23,air:.5});M(b,300,CLAY,{at:.1,d:.03,amp:.3});lpf(b,900)});
  one("beads",1.2,2,b=>knocks(b,9,1300,980,.7,.8,0,.012));
  one("cymbal",2.6,2,(b,v)=>{P(b,"mCr1",{r:[.8,.7][v],from:.5,a:.4,h:.5,d:.5,amp:.6});P(b,"crash",{at:.9,r:.8,d:.5,amp:.35,lp:5000})});
  one("scissors",.7,2,(b,v)=>{for(const t of v?[0,.2,.4]:[0,.24]){W(b,{at:t,dur:.08,f:[2600,5200,4200],q:1.4});M(b,3300,PLATE,{at:t+.08,d:.03,amp:.6})}});
  one("hammer",1.2,2,(b,v)=>{for(const t of v?[0,.42]:[0,.3,.6]){P(b,"brakeT",{at:t,r:.9,amp:.8});M(b,1450,PLATE,{at:t,d:.14,amp:.5})}});
  one("broom",1.5,2,b=>{for(const t of[0,.62])W(b,{at:t,dur:.42,f:[1300,3400,2100],q:.6,amp:1})});
  one("stone",.4,3,(b,v)=>{M(b,[1650,1480,1800][v],STONE,{d:.03});M(b,520,WOOD,{d:.025,amp:.6})});
  one("knock",.7,3,(b,v)=>{for(const t of[[0,.16],[0,.13,.26],[0]][v]){M(b,430,WOOD,{at:t,d:.03});M(b,900,WOOD,{at:t,d:.012,amp:.5})}});
  one("fish",.5,2,(b,v)=>P(b,v?"mSl1":"mSl2",{r:1.6,d:.12}));
  one("gust",2.4,2,(b,v)=>W(b,{dur:2.2,f:[200,[760,1050][v],240],pk:.4,q:1.1,wob:.12,wr:5}));
  one("thunder",3.6,2,(b,v)=>{N(b,220,{type:"lp",g:70,k:.8,a:.05,h:.3,d:.7,am:.6,ar:[5,7][v]});N(b,90,{at:.4,type:"lp",a:.2,h:.5,d:.6,amp:.8,am:.5,ar:3.3})});
  one("bones",.9,2,(b,v)=>knocks(b,[7,11][v],1500,900,.5,.8,0,.01));
  one("steps",2.2,2,(b,v)=>{for(let i=0;i<6;i++){thud(b,95+v*12,.7,.045,i*.33);links(b,3,.05,.12,i*.33,2500,4500)}lpf(b,1800)});
  one("whistle",1.2,2,(b,v)=>{T(b,[1500,1750][v],{g:[2300,2100][v],k:.1,a:.03,h:.25,d:.06});T(b,2300,{at:.5,g:1600,k:.12,a:.03,h:.2,d:.06})});
  one("gears",1.8,2,(b,v)=>{for(let i=0;i<9;i++){M(b,[260,300][v],WOOD,{at:i*.19,d:.03,amp:.8});click(b,.3,i*.19+.02,1800)}creak(b,{dur:1.6,r0:22,r1:26,f:420,amp:.3})});
  one("bubbling",1.4,2,b=>bubbles(b,26,1.2,.9,0,170,520));
  one("sigh",2,2,(b,v)=>{N(b,[900,1150][v],{g:500,k:.6,a:.4,h:.3,d:.35,q:1.6});sing(b,{dur:1.4,f:[330,390][v],g:260,v:[620,1300],w:[420,1000],air:.5,amp:.5})});
  one("twang",1.4,3,(b,v)=>K(b,[196,147,247][v],{damp:.994,bright:.35,pos:.3}));
  one("dance",2.2,2,(b,v)=>{for(let i=0;i<6;i++){links(b,4,.06,.35,i*.32+v*.02,3200,6200);thump(b,130,.2,.03,i*.32)}});
  return out};

/* 0 Black River, 1 Flaming Mountains, 2 false temple, 3 Black Rooster Kingdom, 4 Silken Web Cave, 5 Lion Camel Ridge, 6 Flat-Top Mountain, 7 Flower-Fruit Mountain, 8 Women's Kingdom, 9 the camp, 10 Heaven */
const PLACES={
 "0":"river:-1|boat*14 frog*9 bell*38","0ferry":"lap:-1 reeds:-6|boat*11 ironbell*13@bell frog*9 crow*21 bell*40","0pier":"lap:-1|creak*8@0,0 plop*7 gull*17 rope*13 splash*19","0altar":"river:-2 reeds:-3|cup*15@wine crow*17 flute*31 drip*9 sigh*37",
 "0nets":"lap~1.3:-4 reeds:-5 wind~1.5:-5|rope*9@web gull*13 splash*11 murmur*21 creak*14","0bridge":"brook~.8:-2 river~1.25:-4|creak*7@0,0 splash*12@water rope*11 heron*19 rock*24","0ice":"high~.6:-3 cave:-3|ice*8 groan*13 crow*27 gust*18","0mill":"fall~.9@0,0:-5 stones~1.1@0,0:-1|gears*10@0,0 creak*11 splash*13@0,0 murmur*29","0barges":"lap:-1 crowd:-7|boat*8@0,0 murmur*9 coin*13 dog*23 rope*12",
 "0boss":"river:-3 hollow:-3|bubbling*8 groan*17 drip*7 bell*30","0shop":"lap~.75:-1 reeds:-9|sigh*21 coin*14 bubbling*16 frog*11","0event":"reeds river:-4|creak*12@0,0 frog*8 heron*20 sigh*33","0rest":"lap:-5 fire@0,-.2:-1|kettle*13@0,-.2 cup*17 spark*7@0,-.2 frog*15",
 "1":"sand:1|spark*8 rock*16 gust*14","1market":"crowd:-2 sand:-5|murmur*7 coin*10 flag*9 cup*14 dog*26","1brick":"furnace@0,0:-1 sand:-6|spark*5@0,0 rock*13 hammer*19 thunder*31","1grove":"sand~.65:-1 fire~.7:-8 wind~.6:-3|spark*6 creak*11 crow*16 gust*15","1fords":"furnace~.8:-3 boil~.6:-7|pop*4 spark*6 puff*9 rock*15 bubbling*8","1well":"wind:-4 hollow@0,0|chain*11@0,0 spark*8@0,0 inhale*19@0,0 rock*17",
 "1bellows":"furnace:-3|inhale*7@0,-.45 gust*9@0,-.45 puff*10 rock*14 spark*8","1terrace":"leaves:1 cicada~.85:-4|bird*11 pour*15@water paper*13 sigh*29 gust*21","1kiln":"fire@0,-.4:1 cicada:-8|jar*7@powder hammer*17 spark*6@0,-.4 murmur*19 coin*31",
 "1boss":"fire:-3 far:-5|drum*12 lion*17 spark*5 horn*27","1shop":"sand~1.35:-1 lap~.8:-5|sigh*19 spark*9 coin*13 cup*17","1event":"leaves sand:-4|paper*8 bird*15 chime*21","1rest":"fire~1.15@0,-.2 leaves~.7:-3|kettle*12@0,-.2 broom*18 cup*15 murmur*23",
 "2":"bowls:-2|fish*8 bell*27 chant*16","2smiles":"bowls:-3 monks:-8|fish*7@lamp laugh*23 paper*17 bell*33 beads*13","2cymbals":"wind:-4 bowls:-4|cymbal*9@.25,-.1 cymbal*13@-.25,.1 chant*17 bell*29","2hand":"high:1 wind:-5|stone*9 rock*14 sigh*24 bell*31 inhale*28","2drums":"wind~1.4:-2 bowls~1.5:-5|drum*8@bell drum*13 ironbell*17@bell flag*11 crow*26",
 "2shelves":"cave:-2|paper*5@cover paper*9 knock*16 beads*12 cough*25 spark*17@lamp","2ladder":"high monks:-6|bell*17@0,-.5 beads*8 broom*12 crow*21 stone*18","2lane":"leaves bees@honey:-2|fruit*6@honey bird*9 bee*8@honey dog*28 fruit*10","2sack":"hollow wind:-7|flag*8 inhale*12 murmur*16 spark*15@lamp groan*21",
 "2boss":"monks:-4 bowls:-5|chant*11 cymbal*17 laugh*21 bell*26","2shop":"cloud lap~.8:-5|sigh*20 coin*13 ironbell*16","2event":"bowls:-5 cave:-5|coin*12 paper*13 sigh*19 stone*11","2rest":"fire~1.2@0,-.2:-1 leaves~1.2:-2|kettle*13@0,-.2 broom*10 bird*13 fish*17",
 "3":"rain:2|drip*7 bell*29 thunder*37","3avenue":"rain:-4 umbrella@cover|drip*8@cover flag*17 thunder*31 bell*27 steps*24","3garden":"rain leaves:-3|drip*5 frog*8 swing*22 sigh*33 coo*19","3roof":"rain:1 wind:-4|ironbell*9@bell cock*24 flag*13 thunder*21 creak*14","3lions":"rain:2|lion*13@lion stone*10@lion rock*15@lion drip*7 thunder*35",
 "3stairs":"brook:-1 rain:-4|steps*17 drip*6 drum*24@0,-.5 murmur*21 thunder*39","3lane":"umbrella@umbrella:1 rain:-5|paper*7@umbrella spark*9@oil scissors*13 murmur*12 cough*27","3hall":"rain:-4 bowls:-4|spark*9@oil steps*16 murmur*14 drip*8 fish*23 bell*35","3cockpit":"crowd:-2 rain:-6|cock*9@cage wings*6@cage coin*11 murmur*8 bones*27",
 "3boss":"rain:-2 bowls:-5|lion*14 thunder*19 bell*28 steps*22","3shop":"umbrella~.75:-2 lap:-7|sigh*19 coin*14 frog*13","3event":"hollow|drip*3 drip*5 splash*17 groan*29 sigh*23","3rest":"rain:-1 fire~.8@0,-.2:-3|kettle*12@0,-.2 cup*14 drip*8 murmur*21",
 "4":"cave:-2|drip*6 twang*11 giggle*23","4springs":"steam:1 boil:-7|splash*8 giggle*9 pour*13 bubbling*7 hum*24","4web":"cave:-2|twang*5@web twang*9@web rope*12 drip*8 giggle*21","4gallery":"cave~.8:-3 bees~1.25:-7|creak*7@cover rope*9@cover sigh*14 drip*9 bones*16","4loom":"night:-4 cave:-4|shuttle*4@0,-.4 shuttle*7@0,-.4 scissors*14 hum*18 twang*10",
 "4leaves":"worms:1 leaves:-5|fruit*13 bird*17 paper*12 sigh*28 drip*15","4herbs":"bees:-1 leaves:-3|bee*7@poison bird*11 pop*9@poison cough*19 cuckoo*23","4furnace":"furnace@0,0:-1 bowls:-7|pop*6@0,0 puff*8@0,0 jar*13 stone*16 chant*24","4thread":"high hollow:-4|twang*6@0,0 rope*8@0,0 rock*17 gust*12 giggle*29",
 "4boss":"cave~1.3:-3 bees~.65:-6|twang*8 bones*11 giggle*14 inhale*21 drip*9","4shop":"steam:2|sigh*18 splash*13 coin*15 bubbling*9","4event":"bees:-2 leaves:-3|cup*9 pour*13 giggle*18 bird*14","4rest":"boil@0,-.2:-2 cave:-6|kettle*11@0,-.2 jar*14 giggle*17 scissors*20",
 "5":"wind:1|crow*10 gust*13 horn*31","5pass":"wind~.7:-1 sand~.8:-5|rock*9 crow*11 gust*12 wolf*27 bones*18","5banners":"flags|flag*5@flag flag*8@flag horn*25 crow*14 steps*21","5city":"wind:-1 crowd:-9|knock*13@-.4,-.4 creak*8 bones*11 dog*22 crow*13","5steamer":"steam boil@0,0:-2|puff*6@0,0 kettle*10 bubbling*8@0,0 laugh*27 spark*12","5nest":"high wind:-4|wings*9 gull*17 creak*12 gust*8 bones*19","5mill":"stones@0,0:1|gears*8@0,0 creak*9@0,0 crow*18 bones*13 groan*25","5wall":"wind:-1 flags:-5|horn*18 flag*8 steps*14 crow*12 wolf*31","5bottle":"hollow|drip*6 inhale*13 groan*17 cup*12 sigh*24",
 "5boss":"far~.85:-3 wind~.7:-7 flags:-12|horn*15 drum*10 lion*17 crow*21","5shop":"sand:-3 wind~.7:-2|sigh*18 coin*14 rock*17","5event":"wind~1.3:-1 cave:-5|murmur*11 horn*24 knock*16 flag*9","5rest":"wind:-3 fire@0,-.2:-2|jar*12 kettle*15@0,-.2 bones*16 spark*8@0,-.2",
 "6":"leaves~1.2:1 wind:-5|bird*8 rock*17 bell*33","6table":"leaves brook:-4|stone*6@gostone stone*11@gostone bird*9 cough*22 cup*18","6lotus":"cave:-4 brook:-3|frog*7 drip*6 plop*8@bud bee*14@bud sigh*30","6store":"fire@furnace:-1 cave:-5|jar*7@wine jar*11@powder pop*8@furnace beads*13 cough*21","6hills":"wind~1.2:-1 leaves~.8:-4|rock*7 thunder*16 groan*13 crow*18 bird*21","6patrol":"night:1 leaves:-5|murmur*8 drum*13@drum ironbell*15 owl*17 cough*19","6bridge":"brook:-1 wind:-5|gears*7@winch chain*10@winch creak*8 murmur*17 bird*19","6gourd":"hollow|inhale*7@0,-.4 cup*13 groan*15 sigh*18 rope*20","6fox":"night:-1 leaves:-3|chime*14 giggle*17 rope*10@foxpost dog*15 owl*23",
 "6boss":"cave:-3 furnace:-7|drum*12 jar*14 inhale*19 laugh*23","7":"leaves:2|monkey*7 bird*9 fruit*17","7orchard":"leaves:1 cicada:-6|fruit*6@tree bird*7@tree monkey*11 bee*13 fruit*10@tree","7curtain":"fall@0,-.35 cave:-6|drip*6 monkey*10 splash*9@0,-.35 stone*17 wings*21","7iron":"fall~.7:-6 river~1.4:-5 wind~.8:-5|chain*8@0,0 groan*14@0,0 splash*10 gull*20 monkey*16","7bowls":"cave:-3 brook:-5|stone*8@bowl cup*12@bowl drip*7 monkey*9 pour*18@bowl","7drill":"far~1.25:-2 leaves:-8|steps*8 drum*10 whistle*12 murmur*13 monkey*15","7egg":"high:-1 cloud:-1|stone*14@egg gust*11 bird*12 rock*17@egg flute*33","7moon":"night:1 brook:-6|plop*7@moon monkey*12 frog*9 owl*18 splash*14@moon","7banana":"leaves~.7 cicada~1.25:-5 brook:-6|fruit*8@bananas monkey*6 bird*10 wings*16 plop*21",
 "7boss":"far:-2 fall:-9|drum*9 monkey*7 steps*14 flag*12",
 "8":"brook|harp*19 giggle*17 chime*13","8ferry":"lap:-1 brook:-6|boat*9@ferry hum*14 frog*13 splash*11 harp*29","8silk":"crowd:-3 flags:-6|scissors*8@bale paper*9@bale giggle*12 coin*11 murmur*14","8swing":"leaves:2|swing*4@swing giggle*14 bird*8 hum*17 chime*20","8gate":"crowd:-1|giggle*8 drum*16 flag*11 murmur*9 chime*17","8wedding":"crowd:-3 night:-4|cup*6@table laugh*17 lute*19 giggle*13 pour*14@table","8bath":"steam:1 brook:-4|kettle*9@kettle pour*8@bucket drip*6 splash*10 hum*21","8wall":"night:-1 wind:-4|twang*14@bow owl*13 steps*15 flute*27 giggle*31","8lute":"cave:-3 leaves:-5|lute*8@peg lute*15@0,-.4 twang*11@peg drip*10 sigh*21",
 "8boss":"cave:-3 bowls:-7|lute*12 dance*9 twang*11 sigh*22 chime*17",
 "9hearth":"night:-2 fire@0,0:-2|spark*7@0,0 owl*19 lute*31 kettle*17@0,0 frog*23","10":"cloud far:-6|bell*19 horn*17 drum*11 thunder*23 harp*31"};

/* ---- the running place ---- */
/* not wanted: whatever burns, crackles, roars or thunders */
const SILENT={fire:1,furnace:1,spark:1,lion:1,thunder:1,horn:1,cicada:1,groan:1};
const A=()=>NB.audio._place,parse=s=>{const[b,q=""]=s.split("|"),w=t=>{const m=/^([a-z]+)(?:~([\d.]+))?(?:\*([\d.]+))?(?:@([^:]+))?(?::(-?[\d.]+))?$/.exec(t);if(!m)throw Error("place: "+t);return{n:m[1],r:+m[2]||1,gap:+m[3]||0,at:m[4]||null,db:+m[5]||0}};const l=(b+" "+q).split(" ").filter(Boolean).map(w).filter(x=>!SILENT[x.n]);return{beds:l.filter(x=>!x.gap),ones:l.filter(x=>x.gap)}};
const keyOf=r=>{const k=r.region|0,id=r.def&&r.def.id||"",t=r.node&&r.node.type||"";return[k+id,k+t,""+k,"0"].find(x=>PLACES[x])};
const READY={};const recipe=k=>READY[k]||(READY[k]=(()=>{const D=NB.kit.audio.D,p=parse(PLACES[k]),need=[];for(const x of p.beds)need.push("b_"+x.n+"@60");for(const x of p.ones)for(const m of D.INST["p_"+x.n].roots)need.push("p_"+x.n+"@"+m);p.need=need;p.use=[...new Set(need.flatMap(q=>D.INST[q.split("@")[0]].use||USE[q.split("@")[0]]||[]))];p.place=1;return p})());
/* the recordings a sound is made of */
const USE={b_sand:["mOc1"],p_lute:["mLu3","mLu4","mLu5","mLu6","mLu7"],p_harp:["mHa4"],p_flute:["mXi4"],p_drum:["bd1"],p_bell:["mTb1"],p_chime:["mWc1","mWc2"],p_cymbal:["mCr1","crash"],p_hammer:["brakeT"],p_fish:["mSl1","mSl2"]};
let now=null,room=null,level=0;
const spot=(at,r)=>{if(!at)return null;const m=/^(-?[\d.]+),(-?[\d.]+)$/.exec(at);if(m)return{x:m[1]*r.w,z:m[2]*r.d};const l=(r.props||[]).filter(p=>p&&(p.kind===at||p.name===at)&&Number.isFinite(p.x)&&!p.dead&&!p.broken&&p.hp!==0);return l.length?l[Math.floor(Math.random()*l.length)]:null};
const hear=(p,h)=>{const x=p.x-(h?h.x:0),d=h?Math.hypot(x,p.z-h.z):6;return{pan:Math.max(-.85,Math.min(.85,x/12)),v:1/(1+Math.max(0,d-3.5)*.11),d}};
function stop(pl,t){for(const b of pl.on){b.g.gain.setTargetAtTime(0,t,.45);try{b.s.stop(t+3)}catch(x){}}}
function start(pl,a,t){for(const b of pl.p.beds){const buf=a.bank.get("b_"+b.n+"@60");if(!buf)continue;const s=a.ctx.createBufferSource(),g=a.ctx.createGain(),w=spot(b.at,pl.r);s.buffer=buf;s.loop=true;s.playbackRate.value=b.r;g.gain.value=0;s.connect(g);let pan=null;if(b.at){pan=a.ctx.createStereoPanner();g.connect(pan);pan.connect(a.mx.place)}else g.connect(a.mx.place);s.start(t,Math.random()*buf.duration*.9);s.onended=()=>{g.disconnect();if(pan)pan.disconnect()};pl.on.push({s,g,pan,w,b})}}
function strike(x,pl,a,t,loud){
  const D=NB.kit.audio.D,n="p_"+x.n,R=D.INST[n].roots,k=R.filter(m=>a.bank.has(n+"@"+m));if(!k.length)return;let m=k[Math.floor(Math.random()*k.length)];if(m===x.last&&k.length>1)m=k[(k.indexOf(m)+1)%k.length];x.last=m;
  const h=NB.hero,w=spot(x.at,pl.r);if(x.at&&!w)return;const c=a.ctx,s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter(),p=c.createStereoPanner(),q=w?hear(w,h):{pan:(Math.random()<.5?-1:1)*(.3+Math.random()*.55),v:.5+Math.random()*.25,d:22};
  s.buffer=a.bank.get(n+"@"+m);s.playbackRate.value=.94+Math.random()*.12;g.gain.value=loud*q.v*Math.pow(10,(x.db-1)/20);f.type="lowpass";f.frequency.value=Math.max(1700,14000/(1+Math.max(0,q.d-5)*.32));p.pan.value=q.pan;
  s.connect(f);f.connect(g);g.connect(p);p.connect(a.mx.place);const wet=a.mx.send[q.d>14?3:2];if(wet)p.connect(wet);s.start(t);s.onended=()=>{p.disconnect();g.disconnect()};PL.struck.push([+t.toFixed(1),x.n,+q.pan.toFixed(2)]);if(PL.struck.length>40)PL.struck.shift()}
function tick(){
  const a=A&&NB.audio&&NB.audio._place;if(!a||!a.ctx||a.ctx.state!=="running")return;const t=a.ctx.currentTime,r=NB.room;
  if(r!==room){room=r;if(now){stop(now,t);now=null}if(r)now={r,p:recipe(keyOf(r)),key:keyOf(r),on:[],go:false,since:t}}
  if(!now)return;const p=now.p;
  if(!now.go){if(p.need.every(k=>a.bank.has(k))){a.forget(p);now.go=true;start(now,a,t);for(const x of p.ones)x.t=t+1+Math.random()*x.gap*.8}else{a.summon(p);return}}
  /* loud between fights, small in them, behind a door while the game waits */
  const G=NB.game||{},busy=a.goal>.2&&!G.paused,L=G.paused?.4:busy?.42:1;level+=(L-level)*(L>level?.06:.25);
  for(const b of now.on){let v=.3*level*Math.pow(10,b.b.db/20);if(b.w){const q=hear(b.w,NB.hero);v*=.35+.65*q.v;b.pan.pan.setTargetAtTime(q.pan*.7,t,.2)}b.g.gain.setTargetAtTime(v,t,t-now.since<4?.7:.25)}
  if(G.paused)return;for(const x of p.ones)if(t>=x.t){x.t=t+x.gap*(.45+Math.random()*1.1)*(busy?1.5:1);strike(x,now,a,t+.03,.62*level*(busy?.9:1))}}
const PL=NB.places={PLACES,keyOf,recipe,struck:[],get now(){return now&&{key:now.key,go:now.go,level,beds:now.on.length}}};
let fault=0;setInterval(()=>{try{tick()}catch(x){if(fault++<3)NB.fail(x,"audio places")}},200);
})();
