/* The Eighty-First Trial: audio.
   1 DSP      pure maths that renders every effect and instrument once (in a worker), so a fight only costs buffer playback. P(b,name,{..}) paints
              a recorded piece of raw material (audio-samples.js: drums, iron, bronze, wood, strings) into a sound; without it the piece's own partials speak
   2 mixer    buses, reverb, compressor, limiter; works with a live or an offline context
   3 music    look-ahead sequencer playing the songs of audio-songs.js, with layers that follow the fight (audio-places.js adds what each map sounds like)
   4 sfx      voice limit, rate limit, stereo, takes from a bag, small sounds step back under a great blow
     song     every landed blow is a note of the running music's scale on the hero's instrument, finishers come home with opera percussion (sing, cadence)
   5 events   the game's own signals turned into sound
   The heroes: audio-heroes.js, one table per hero (weapon, body, signatures), rendered only for the hero who plays (order). Every sound a hero's own file asks
   for (sfx with own:1, set by the kits of the heroes) becomes his: "slam" is r_slam_<class>, built by ROLE from his weapon when the table has none. What foes are made of: MAT and MATTER */
"use strict";
(function(){

/* ===================================================== 1 DSP ===================================================== */
/* self contained: its source text is also sent to a worker */
function DSP(){
  /* TQ squeezes the starts of all layers of a signature, never the layers themselves, so that its weight falls on the blow of the skill */
  let S=44100,R=Math.random,TQ=1;
  const{min,max,sin,cos,exp,pow,tanh,floor,abs,sqrt,tan,PI,log10,ceil}=Math,TAU=PI*2;
  const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
  const rr=(a,b)=>a+R()*(b-a),hz=m=>440*pow(2,(m-69)/12),buf=d=>new Float32Array(ceil(d*S));
  const env=(t,a,h,d)=>t<a?t/a:t<a+h?1:exp(-(t-a-h)/d);
  const blep=(p,dp)=>p<dp?(p/=dp,p+p-p*p-1):p>1-dp?(p=(p-1)/dp,p*p+p+p+1):0;
  /* gliding oscillator f -> g with time constant k. type 0 sine 1 saw 2 square */
  function T(b,f,o){
    const{at=0,g=f,k=.05,amp=1,a=.002,h=0,d=.1,type=0,vib=0,vr=5,fm=0,fr=1,fd=d,am=0,ar=8}=o,i0=floor(at*S*TQ),n=min(b.length-i0,floor((a+h+d*8)*S));let p=0,q=0;
    for(let i=0;i<n;i++){const t=i/S,dp=(g+(f-g)*exp(-t/k))*(vib?1+vib*sin(TAU*vr*t):1)/S;p+=dp;if(p>=1)p-=1;let x;
      if(type===1)x=2*p-1-blep(p,dp);else if(type===2){const p2=(p+.5)%1;x=(p<.5?1:-1)+blep(p,dp)-blep(p2,dp)}else if(fm){q+=dp*fr;x=sin(TAU*p+fm*exp(-t/fd)*sin(TAU*q))}else x=sin(TAU*p);
      if(am)x*=1-am*(.5+.5*sin(TAU*ar*t));b[i0+i]+=x*amp*env(t,a,h,d)}
  }
  /* state variable filter core with roughly constant noise power while it sweeps */
  function filt(type,q){let g=0,k=1/q,a1=0,a2=0,a3=0,c1=0,c2=0,gn=1;return{set(f){f=min(f,S*.45);g=tan(PI*f/S);a1=1/(1+g*(g+k));a2=g*a1;a3=g*a2;gn=type==="hp"?1:min(14,sqrt(S/2/(1.57*(type==="lp"?f:f/q))))},
    run(x){const v3=x-c2,v1=a1*c1+a2*v3,v2=c2+a2*c1+a3*v3;c1=2*v1-c1;c2=2*v2-c2;return(type==="lp"?v2:type==="bp"?v1*k:x-k*v1-v2)*gn}}}
  /* filtered noise burst. dust: sparse crackles per second instead of steady noise */
  function N(b,f,o){
    const{at=0,g=f,k=.08,amp=1,a=.001,h=0,d=.05,type="bp",q=1,am=0,ar=20,dust=0}=o,i0=floor(at*S*TQ),n=min(b.length-i0,floor((a+h+d*8)*S)),F=filt(type,q),dp=dust/S;
    for(let i=0;i<n;i++){const t=i/S;if(!(i&15))F.set(g+(f-g)*exp(-t/k));let x=F.run(dust?(R()<dp?(R()*2-1)*14:0):R()*2-1);if(am)x*=1-am*(.5+.5*sin(TAU*ar*t));b[i0+i]+=x*amp*env(t,a,h,d)}
  }
  /* air movement: swells to its peak at pk (0..1) of dur, centre frequency goes through three points */
  function W(b,o){
    const{at=0,dur=.25,f=[400,1600,500],q=1.2,amp=1,pk=.45,type="bp",wob=0,wr=9}=o,i0=floor(at*S*TQ),n=min(b.length-i0,floor(dur*S)),F=filt(type,q),e=Math.log(.5)/Math.log(pk);
    for(let i=0;i<n;i++){const u=i/n;if(!(i&15)){const v=u<pk?u/pk:(u-pk)/(1-pk),s=v*v*(3-2*v),A=u<pk?f[0]:f[1],B=u<pk?f[1]:f[2];F.set((A*pow(B/A,s))*(wob?1+wob*sin(TAU*wr*i/S):1))}const w=sin(PI*pow(u,e));b[i0+i]+=F.run(R()*2-1)*w*w*amp}
  }
  /* struck body: decaying partials [ratio, amp, decay factor] */
  function M(b,f,parts,o={}){
    const{at=0,amp=1,d=.3,a=0,jit=0,bright=1,beat=0}=o,i0=floor(at*S*TQ);
    for(const[ra,am,de]of parts)for(let c=0;c<(beat&&ra<=2?2:1);c++){const fr=f*ra*(1+rr(-jit,jit))*(c?1+beat:1);if(fr>S*.45)continue;const w=TAU*fr/S,tau=d*de,rad=exp(-1/(tau*S)),n=min(b.length-i0,floor(tau*8*S)),c1=2*rad*cos(w),c2=-rad*rad,ph=a?rr(0,TAU):0,A=amp*am*(ra>1?pow(bright,Math.log2(ra)):1)*(beat&&ra<=2?.6:1),na=a*S;
      let y1=sin(ph-w)/rad,y2=sin(ph-2*w)/(rad*rad);
      for(let i=0;i<n;i++){const y=c1*y1+c2*y2;y2=y1;y1=y;b[i0+i]+=y*A*(i<na?i/na:1)}}
  }
  /* STONE: struck stone chime, dry and short. GONG: inharmonic bronze disc */
  const STONE=[[1,1,.6],[1.5,.22,.4],[2.27,.3,.32],[3.32,.16,.2],[4.71,.08,.12]],GONG=[[1,1,1],[1.47,.55,.8],[1.94,.45,.7],[2.57,.36,.55],[3.08,.28,.46],[3.93,.2,.34],[5.12,.14,.22],[6.8,.09,.14],[8.7,.06,.09]],
    PLATE=[[1,1,1],[1.51,.7,.7],[2.03,.55,.6],[2.76,.6,.5],[3.41,.35,.35],[4.6,.3,.25],[5.4,.28,.2],[7.1,.2,.12],[8.93,.15,.08]],
    GLASS=[[1,1,1],[2.32,.5,.6],[4.25,.3,.35],[6.63,.15,.2],[9.38,.07,.1]],WOOD=[[1,1,1],[2.57,.4,.5],[4.2,.2,.3],[6.1,.1,.2]],SKIN=[[1,1,1],[1.59,.5,.6],[2.14,.35,.45],[2.65,.2,.35],[3.5,.1,.2]],COIN=[[1,1,1],[1.47,.6,.8],[2.09,.5,.6],[2.56,.35,.4],[3.9,.2,.2]];
  /* plucked string */
  function K(b,f,o={}){
    const{at=0,amp=1,damp=.996,bright=.5,s=.5,pos=.18}=o,i0=floor(at*S*TQ),P=S/f,N0=max(2,floor(P-s-.1)),fr=P-s-N0,C=(1-fr)/(1+fr),L=new Float32Array(N0);let lp=0;
    for(let i=0;i<N0;i++){lp+=bright*((R()*2-1)-lp);L[i]=lp}
    const c=floor(N0*pos),E=L.slice();let mn=0;for(let i=0;i<N0;i++){L[i]=E[i]-E[(i-c+N0)%N0];mn+=L[i]}mn/=N0;for(let i=0;i<N0;i++)L[i]-=mn;
    let j=0,pv=0,ax=0,ay=0;const n=b.length-i0;
    for(let i=0;i<n;i++){const x=L[j],y=damp*((1-s)*x+s*pv);pv=x;const z=C*y+ax-C*ay;ax=y;ay=z;L[j]=z;if(++j>=N0)j=0;b[i0+i]+=x*amp}
  }
  /* rope or wood under load: stick-slip pulses through a body */
  function creak(b,o){const{at=0,dur=.3,r0=35,r1=80,f=600,amp=1}=o;let t=0;while(t<dur){const u=t/dur,r=r0+(r1-r0)*u;M(b,f*rr(.92,1.08),WOOD,{at:at+t,amp:amp*sin(PI*min(1,u*1.1))*rr(.5,1),d:.007});t+=rr(.7,1.3)/r}}
  /* gong with the bend of thin bronze: bend<0 falls, >0 climbs to its note */
  const gong=(b,f,o={})=>{const{at=0,amp=1,d=.6,bend=-.03,k=.12,a=.002,bright=1}=o;for(const[ra,am,de]of GONG){const q=f*ra*rr(.997,1.003);if(q>S*.45)continue;T(b,q*(1-bend),{g:q,k,at,a:a*(1+ra*.4),d:d*de,amp:amp*am*pow(bright,ra-1)*.55})}N(b,f*7,{at,type:"hp",a:.003,d:d*.12,amp:amp*.07*bright})};
  const hiss=(b,amp,d,at=0,f=6200)=>{N(b,f,{at,type:"hp",a:.0015,d,amp});N(b,f*.62,{at,d:d*.5,amp:amp*.5,q:.8})};
  /* finger plucks and a blown note for signals */
  const pluck=(b,f,o={})=>{const{at=0,amp=1,len=1.2,bright=.6}=o;K(b,f,{at,amp,damp:pow(.001,1/(f*len)),bright,s:.4,pos:.11});M(b,min(2400,f*3.1),WOOD,{at,d:.006,amp:amp*.25})};
  const blow=(b,f,o={})=>{const{at=0,dur=.4,amp=1,from=1}=o,i0=floor(at*S*TQ),n=min(b.length-i0,floor(dur*S));let ph=0;for(let i=0;i<n;i++){const t=i/S,e=min(1,t/.03)*min(1,(dur-t)/.08),v=1+(from-1)*exp(-t/.035)+.007*min(1,t/.3)*sin(TAU*5.2*t);ph+=TAU*f*v/S;b[i0+i]+=e*amp*.6*(sin(ph)+.32*sin(2*ph)+.24*sin(3*ph+.3)+.08*sin(5*ph))}N(b,f*2.6,{at,a:.02,h:max(.01,dur-.1),d:.03,amp:amp*.08,q:1.4})};
  const PEN=[0,2,4,7,9,12,14,16,19,21,24];
  const thump=(b,f,amp,d,at=0)=>T(b,f*3,{g:f,k:.016,amp,d,a:.0015,at}),click=(b,amp,at=0,f=3200)=>N(b,f,{type:"hp",amp,d:.0022,at});
  const links=(b,n,span,amp,at=0,lo=2100,hi=4700)=>{for(let i=0;i<n;i++)M(b,rr(lo,hi),PLATE,{at:at+pow(R(),1.3)*span,amp:amp*rr(.3,1),d:rr(.014,.045),jit:.03})};
  const shards=(b,n,span,amp,at=0,lo=2400,hi=7200)=>{for(let i=0;i<n;i++)M(b,rr(lo,hi),GLASS,{at:at+pow(R(),2)*span,amp:amp*rr(.2,1),d:rr(.015,.07)})};
  const bubbles=(b,n,span,amp,at=0,lo=260,hi=620)=>{for(let i=0;i<n;i++){const f=rr(lo,hi);T(b,f,{at:at+R()*span,g:f*rr(1.7,2.5),k:.03,a:.004,d:rr(.012,.03),amp:amp*rr(.4,1)})}};
  function biq(b,B0,B1,B2,A0,A1,A2){let x1=0,x2=0,y1=0,y2=0;B0/=A0;B1/=A0;B2/=A0;A1/=A0;A2/=A0;for(let i=0;i<b.length;i++){const x=b[i],y=B0*x+B1*x1+B2*x2-A1*y1-A2*y2;x2=x1;x1=x;y2=y1;y1=y;b[i]=y}return b}
  const hpf=(b,f,q=.707)=>{const w=TAU*f/S,c=cos(w),al=sin(w)/2/q;return biq(b,(1+c)/2,-1-c,(1+c)/2,1+al,-2*c,1-al)},lpf=(b,f,q=.707)=>{const w=TAU*f/S,c=cos(w),al=sin(w)/2/q;return biq(b,(1-c)/2,1-c,(1-c)/2,1+al,-2*c,1-al)};
  const peak=b=>{let m=1e-9;for(let i=0;i<b.length;i++)m=max(m,abs(b[i]));return m};
  const drive=(b,k)=>{const p=peak(b);for(let i=0;i<b.length;i++)b[i]=tanh(b[i]/p*k)};
  /* loudness in dB: loudest window of the weighted signal (same weighting idea as broadcast meters) */
  function loud(chs,win){
    let sum=null;for(const c of chs){const w=c.slice(),A=pow(10,4/40),om=TAU*1680/S,cs=cos(om),al=sin(om)/2*sqrt(2),sq=2*sqrt(A)*al;biq(w,A*((A+1)+(A-1)*cs+sq),-2*A*((A-1)+(A+1)*cs),A*((A+1)+(A-1)*cs-sq),(A+1)-(A-1)*cs+sq,2*((A-1)-(A+1)*cs),(A+1)-(A-1)*cs-sq);hpf(w,45,.5);if(!sum)sum=new Float32Array(w.length);for(let i=0;i<w.length;i++)sum[i]+=w[i]*w[i]}
    const n=min(sum.length,floor(win*S)),st=max(1,n>>2);let best=1e-12;for(let i=0;i+n<=sum.length;i+=st){let e=0;for(let j=i;j<i+n;j++)e+=sum[j];best=max(best,e/floor(win*S))}return 10*log10(best)-.7;
  }

  /* ---- effects: d(name, seconds, loudness dB, {n variants, gap s, rev 0..3, pri, tuned}, paint) ---- */
  const SFX={},d=(name,dur,db,o,f)=>{SFX[name]=Object.assign({dur,db,n:1,gap:.05,rev:1,pri:1,f},o)};
  const D=hz(62);           /* tuned sounds are written around D and shifted to the key of the music */
  const note=s=>D*pow(2,s/12);
  d("swing",.3,-32,{n:4,rev:0,pri:0},b=>{const t=rr(.17,.23);W(b,{dur:t,f:[420,rr(1500,2100),600],q:1.1});W(b,{dur:t*.8,at:.02,f:[2500,5000,2800],q:1.6,amp:.2})});
  d("swingHeavy",.5,-27,{n:3,rev:0},b=>{W(b,{dur:rr(.34,.42),f:[150,rr(620,780),210],q:.9,pk:.55});W(b,{dur:.3,at:.06,f:[900,2300,900],q:1.4,amp:.28,pk:.6});T(b,70,{g:52,a:.12,d:.07,amp:.35})});
  d("hitSteel",.28,-26,{n:4,gap:.045},b=>{click(b,.9);N(b,3400,{g:900,k:.02,type:"lp",d:.022,amp:.7});M(b,rr(1500,2050),PLATE,{d:.05,amp:.3,jit:.04});thump(b,rr(120,150),.9,.045)});
  d("hitHeavy",.55,-20,{n:3,pri:2},(b,i)=>{if(i===1)thump(b,74,.8,.08,.05);if(i===2)M(b,rr(230,270),WOOD,{d:.05,amp:.7});click(b,1);thump(b,rr(54,62),1.25,.13);N(b,2600,{g:320,k:.03,type:"lp",d:.055,amp:.9});N(b,1700,{d:.016,amp:.6,q:.8});M(b,rr(440,560),PLATE,{d:.11,amp:.22,jit:.03});drive(b,1.7)});
  d("shieldBlock",.7,-24,{n:3,gap:.08},b=>{click(b,.7);M(b,rr(310,360),PLATE,{d:.2,amp:.5,jit:.02});M(b,190,WOOD,{d:.035,amp:.9});thump(b,95,.7,.07);N(b,1300,{d:.025,amp:.5})});
  d("chain",.6,-29,{n:3,gap:.09},b=>{links(b,13,.34,.5);N(b,4200,{a:.03,h:.12,d:.07,amp:.12});W(b,{dur:.36,f:[260,700,300],amp:.35})});
  d("lantern",.8,-25,{n:2},b=>{N(b,260,{g:1500,k:.05,type:"lp",a:.012,d:.13,amp:.9});thump(b,82,.8,.09);gong(b,note(12),{d:.16,amp:.22,a:.004,bend:.02});N(b,2600,{dust:60,d:.16,amp:.5,q:2})});
  d("flare",1.1,-22,{n:2,pri:2},b=>{N(b,900,{g:4600,k:.12,a:.02,d:.2,amp:.7,q:.8});thump(b,70,.8,.13);for(const s of[7,14,19,26])M(b,note(s)*rr(.998,1.002),GLASS,{at:.01+s*.0015,d:.36,amp:.2,a:.012});N(b,6500,{type:"hp",a:.03,d:.12,amp:.12})});
  d("heal",1.4,-28,{n:2,gap:.22,rev:2,tuned:1},b=>{[0,7,14].forEach((s,i)=>{T(b,note(s+12),{at:i*.085,a:.03,d:.3,amp:.5});M(b,note(s+12),GLASS,{at:i*.085,d:.42,amp:.22,a:.006,bright:.7})});N(b,3400,{a:.12,d:.2,amp:.1,q:.8})});
  d("moth",.6,-31,{n:3,rev:1},b=>{N(b,1500,{g:2300,k:.2,a:.05,h:.12,d:.08,q:1.3,am:.95,ar:rr(26,33)});N(b,420,{a:.04,h:.1,d:.07,amp:.5,am:.9,ar:29});T(b,1180,{g:1560,k:.15,a:.08,d:.07,amp:.08,vib:.03,vr:27})});
  d("stealth",1,-29,{rev:2},b=>{W(b,{dur:.75,f:[2600,900,190],pk:.22,q:.8});T(b,330,{g:147,k:.22,a:.06,d:.17,amp:.35,vib:.01,vr:6});N(b,5200,{type:"hp",a:.2,d:.1,amp:.12})});
  d("stab",.22,-26,{n:4,rev:0},b=>{W(b,{dur:.06,f:[1800,4200,3000],amp:.5});N(b,2700,{at:.022,d:.013,amp:.9,q:.8});N(b,520,{at:.026,g:300,k:.03,d:.026,amp:.8,q:1.5});thump(b,165,.7,.03,.022);M(b,3600,PLATE,{at:.02,d:.022,amp:.2,jit:.05})});
  d("venom",.6,-28,{n:3},b=>{bubbles(b,9,.26,.6);N(b,4300,{a:.02,d:.09,amp:.35,q:.7,am:.5,ar:41});N(b,650,{a:.01,d:.07,amp:.5,q:2})});
  d("rope",.55,-27,{n:3},b=>{creak(b,{dur:.17,r0:55,r1:130,f:480,amp:.8});W(b,{at:.09,dur:.17,f:[600,2600,1400],pk:.8,amp:.6});N(b,3000,{at:.225,type:"hp",d:.006,amp:1.2});thump(b,130,.6,.04,.225)});
  d("beads",.4,-29,{n:3},b=>{for(let i=0;i<7;i++)M(b,rr(820,1500),WOOD,{at:i*.034+rr(0,.016),d:.012,amp:rr(.4,1)})});
  d("palm",.4,-24,{n:4},b=>{thump(b,rr(88,104),1.1,.07);N(b,1150,{d:.02,amp:.9,q:.7});click(b,.35);W(b,{at:.02,dur:.2,f:[900,500,240],pk:.2,amp:.35});drive(b,1.4)});
  d("dash",.32,-30,{n:4,gap:.12,rev:0},(b,i)=>{W(b,{dur:[.25,.2,.3,.16][i],f:[500,rr(1900,2300)*[1,1.35,.7,1.1][i],700],pk:[.32,.2,.5,.3][i],q:.9});if(i===3)W(b,{at:.11,dur:.18,f:[700,2600,900],pk:.4,q:1,amp:.7});W(b,{dur:.18,f:[130,260,120],pk:.3,q:.8,amp:.6})});
  d("leap",.5,-28,{n:2},b=>{W(b,{dur:.4,f:[240,1300,520],pk:.6,q:.9});N(b,700,{d:.03,amp:.6,am:.7,ar:30});thump(b,110,.5,.05)});
  d("slam",1.2,-17.5,{n:4,rev:2,pri:3,gap:.1},(b,i)=>{if(i===1){thump(b,58,1,.16,.085);N(b,1300,{at:.085,g:300,k:.03,type:"lp",d:.06,amp:.7})}if(i===2){M(b,rr(210,240),WOOD,{d:.06,amp:.9});creak(b,{at:.03,dur:.16,r0:140,r1:40,f:460,amp:.5})}if(i===3)M(b,rr(150,170),PLATE,{d:.2,amp:.45,jit:.03});click(b,.8);thump(b,43*[1,.84,1.3,1.1][i],1.5,[.26,.22,.17,.28][i]);N(b,1900,{g:130,k:.09,type:"lp",d:.17,amp:1.1});N(b,1500,{d:.025,amp:.7,q:.7});N(b,1900,{at:.06,dust:130,a:.02,d:.2,amp:.55,q:1.4});drive(b,1.8)});
  d("gust",1,-25,{n:2,rev:2},b=>{W(b,{dur:.85,f:[220,rr(1000,1300),330],q:.75,pk:.35,wob:.18,wr:7});W(b,{dur:.7,at:.05,f:[1500,3800,1700],q:1.2,pk:.4,amp:.25});T(b,95,{g:60,a:.08,d:.12,amp:.4})});
  d("bell",2.4,-21,{n:2,rev:2,pri:2,tuned:1,gap:.12},b=>{gong(b,note(-7),{d:.8,amp:.8,bend:-.035,k:.2});click(b,.3);M(b,note(-19)*1.01,SKIN,{d:.05,amp:.5})});
  d("ult",3.4,-19,{n:2,rev:2,pri:4,gap:.4,tuned:1},b=>{click(b,1.1);M(b,1250,WOOD,{d:.012,amp:.6});thump(b,37,1.7,.36);M(b,92,SKIN,{d:.16,amp:.5});N(b,5200,{g:260,k:.16,type:"lp",d:.28,amp:1});N(b,1500,{d:.03,amp:.8,q:.6});gong(b,note(-19),{d:1.1,amp:.85,bend:-.05,k:.3});hiss(b,.3,.3);PEN.slice(0,6).forEach((s,i)=>pluck(b,note(s),{at:.05+i*.035,amp:.22,len:1.4}));N(b,2400,{at:.1,dust:120,a:.05,d:.35,amp:.4,q:1.2});drive(b,1.9)});
  d("glassShot",.45,-28,{n:4},b=>{const f=rr(1850,2350);M(b,f,GLASS,{d:.07,amp:.7});T(b,f*.5,{g:f*.9,k:.03,d:.04,amp:.35});W(b,{dur:.18,f:[2200,4600,2600],pk:.25,amp:.35})});
  d("glassBreak",1,-22,{n:3,gap:.09,pri:2},b=>{click(b,1.3);N(b,4200,{g:2200,k:.04,d:.028,amp:1,q:.6});thump(b,150,.6,.04);shards(b,26,.42,.4);N(b,5200,{dust:110,d:.16,amp:.6,q:1})});
  d("frost",.8,-27,{n:3},b=>{N(b,5600,{type:"hp",a:.02,d:.1,amp:.3});N(b,3600,{dust:190,a:.01,d:.13,amp:.75,q:2});M(b,rr(1450,1750),GLASS,{d:.19,amp:.35,a:.004,bright:.8});W(b,{dur:.3,f:[1800,700,300],pk:.2,amp:.4})});
  d("fire",.8,-25,{n:3},b=>{N(b,520,{g:1500,k:.03,type:"lp",a:.01,d:.15,amp:.9});N(b,240,{a:.02,d:.16,amp:.8,q:.8,am:.4,ar:17});thump(b,74,.8,.09);N(b,2500,{dust:110,d:.2,amp:.6,q:1.5})});
  d("castLoop",1.2,-34,{gap:.6},b=>{N(b,750,{a:.4,d:.16,q:2,amp:.7});T(b,note(0),{a:.45,d:.15,amp:.3,vib:.004,vr:5});T(b,note(7),{a:.5,d:.14,amp:.2,vib:.005,vr:4.3})});
  d("castDone",.5,-30,{n:2},b=>{T(b,440,{g:880,k:.05,a:.006,d:.06,amp:.5});M(b,note(24),GLASS,{at:.03,d:.13,amp:.3});W(b,{dur:.16,f:[800,2600,1600],pk:.4,amp:.4})});
  d("bow",.45,-28,{n:4},b=>{K(b,rr(140,160),{damp:.955,bright:.8,amp:.9});click(b,.4);W(b,{at:.01,dur:.18,f:[1500,3400,2200],pk:.3,amp:.4});M(b,410,WOOD,{d:.014,amp:.5})});
  d("bowHeavy",.7,-23,{n:2,pri:2},b=>{K(b,92,{damp:.97,bright:.85,amp:1.1});click(b,.8);thump(b,80,.9,.08);W(b,{at:.01,dur:.32,f:[700,2800,900],pk:.25,amp:.6});M(b,300,WOOD,{d:.02,amp:.6});drive(b,1.3)});
  d("arrowHit",.32,-29,{n:4,rev:0},b=>{M(b,rr(290,360),WOOD,{d:.024,amp:1});click(b,.5);N(b,1500,{d:.012,amp:.5});T(b,142,{at:.012,d:.05,amp:.35,am:.9,ar:34})});
  d("trap",.55,-25,{n:2},b=>{for(const[t,f]of[[0,980],[.042,1240]]){click(b,.8,t);M(b,f*rr(.98,1.02),PLATE,{at:t,d:.06,amp:.5})}thump(b,140,.6,.04,.042);T(b,310,{at:.05,g:210,k:.1,d:.08,amp:.2,vib:.06,vr:31})});
  d("growl",.7,-27,{n:3,gap:.2},b=>{const f=rr(98,120);T(b,f,{type:1,g:f*.72,k:.3,a:.04,h:.15,d:.09,amp:.6,am:.8,ar:rr(24,30)});N(b,620,{a:.04,h:.14,d:.09,amp:.5,am:.8,ar:27,q:2});lpf(b,1300);N(b,1900,{a:.05,h:.1,d:.07,amp:.08,q:2})});
  d("bite",.28,-26,{n:3},b=>{for(const t of[0,.036]){M(b,rr(1500,1900),WOOD,{at:t,d:.008,amp:.9});click(b,.4,t)}N(b,620,{at:.036,g:350,d:.035,amp:.7,q:1.4});thump(b,150,.5,.03,.036)});
  d("hollow",.8,-26,{n:3},b=>{const f=rr(200,235);T(b,f,{g:f*.36,k:.13,fm:2.4,fr:1.41,fd:.18,a:.008,d:.15,amp:.7});N(b,2300,{a:.03,d:.13,amp:.3,q:2,am:.7,ar:19});T(b,58,{a:.01,d:.14,amp:.6})});
  d("ledger",.55,-31,{n:3},b=>{for(let i=0;i<5;i++)W(b,{at:i*.062+rr(0,.02),dur:.085,f:[1500,rr(2700,3700),1900],pk:.3,q:1,amp:rr(.5,1)});M(b,210,WOOD,{at:.34,d:.02,amp:.5})});
  d("coin",.6,-30,{n:4,gap:.06},b=>{const f=rr(2850,3300);M(b,f,COIN,{d:.13,amp:.5});M(b,f*1.09,COIN,{at:rr(.05,.08),d:.17,amp:.35})});
  d("creditor",1.4,-24,{n:2,rev:2,pri:2,gap:.3},b=>{for(const f of[73,77.5,110])T(b,f,{type:1,g:f*.9,k:.5,a:.12,h:.2,d:.16,amp:.4,vib:.012,vr:5.3});const c=b.slice();b.fill(0);const F1=filt("bp",5),F2=filt("bp",6);F1.set(560);F2.set(1050);for(let i=0;i<b.length;i++)b[i]=F1.run(c[i])*.5+F2.run(c[i])*.4+c[i]*.15;M(b,2350,WOOD,{d:.018,amp:.35});M(b,2650,WOOD,{at:.09,d:.02,amp:.3});N(b,3000,{a:.15,d:.18,amp:.1,q:2})});
  d("drain",.9,-28,{n:2,gap:.15},b=>{W(b,{dur:.7,f:[300,1500,420],pk:.7,q:1.6,wob:.12,wr:11});T(b,540,{g:170,k:.3,a:.08,h:.1,d:.13,amp:.35,vib:.04,vr:9})});
  /* a lute: nail on the string, the string itself (short, bright), the wooden belly. lutePluck: one string, its height by `pitch`; luteSweep: the nails run over all four strings, up or down */
  const nail=(b,f,at,a,q=1)=>{K(b,f,{at,amp:a*1.5,damp:pow(.001,1/(f*1.15*q)),bright:.5,s:.5,pos:.11});N(b,rr(3400,4200),{at:max(0,at-.004),d:.005,amp:a*.2,q:.8});M(b,rr(2150,2450),WOOD,{at,d:.004,amp:a*.14});M(b,610,WOOD,{at,d:.03,amp:a*.2})};
  d("lutePluck",.8,-27,{n:3,gap:.05,rev:2,tuned:1},(b,i)=>{nail(b,note(12),.004,1);if(i===2)nail(b,note(12),.034,.45,.6)});
  d("luteSweep",1.4,-22.5,{n:3,gap:.12,rev:2,pri:2,tuned:1},(b,i)=>{const l=i&1?[14,7,2,-5]:[-5,2,7,14];l.forEach((n,k)=>nail(b,note(n),.004+k*(i===2?.018:.022),.7+k*.12,1.5));M(b,190,SKIN,{at:.085,d:.05,amp:.55})});
  d("bellSmall",.7,-28,{n:3,gap:.08,rev:2,tuned:1},b=>{M(b,note(12)*rr(.996,1.004),STONE,{d:.3,amp:.7});click(b,.2);M(b,note(0),WOOD,{d:.02,amp:.35})});
  d("censer",.9,-28,{n:2},b=>{links(b,8,.2,.3,0,2600,5000);N(b,480,{at:.08,g:1500,k:.08,type:"lp",a:.04,d:.13,amp:.8});M(b,note(12),STONE,{at:.1,d:.2,amp:.18,a:.01})});
  d("beam",.8,-25,{n:2,gap:.12},b=>{for(const f of[220,331,441.5])T(b,f,{type:1,a:.02,h:.22,d:.09,amp:.25,vib:.006,vr:13});lpf(b,2600);N(b,4200,{a:.015,h:.2,d:.08,amp:.22,q:.8});thump(b,85,.6,.07)});
  d("foeHit",.2,-31,{n:4,gap:.045,rev:0,pri:0},(b,i)=>{if(i&1)M(b,rr(420,640),WOOD,{at:i>1?.02:0,d:.01,amp:.4});N(b,1900,{g:700,k:.02,type:"lp",d:.018,amp:.9});thump(b,rr(140,175),.7,.03)});
  d("foeDie",.9,-24.5,{n:4,gap:.06,pri:2},b=>{thump(b,rr(78,95),1,.09);W(b,{dur:.5,f:[1300,900,230],pk:.12,q:1,amp:.7});N(b,1700,{at:.03,dust:150,a:.01,d:.16,amp:.6,q:1.3});M(b,rr(560,640),WOOD,{at:.015,d:.05,amp:.3});W(b,{at:.05,dur:.4,f:[500,240,120],pk:.2,q:1.4,amp:.5,wob:.2,wr:12})});
  d("foeSwing",.34,-31,{n:3,rev:0,pri:0},b=>{W(b,{dur:rr(.22,.28),f:[260,rr(780,980),260],q:1,pk:.5})});
  d("foeShoot",.4,-30,{n:3,pri:0},b=>{T(b,440,{g:230,k:.05,d:.055,amp:.6,fm:1.2,fr:2.01});W(b,{dur:.2,f:[600,1700,800],pk:.25,amp:.7});thump(b,150,.35,.03)});
  d("foeCast",.9,-28.5,{n:3,gap:.18},b=>{for(const s of[-5,-4,2])T(b,note(s),{a:.28,h:.08,d:.1,amp:.3,fm:.8,fr:2,fd:.5,vib:.006,vr:6});N(b,1300,{a:.3,h:.05,d:.08,amp:.4,q:2.5})});
  d("foeSpawn",1,-29,{n:3,gap:.09,rev:2},(b,i)=>{if(i===1)knocks(b,5,500,1100,.3,.3,.06,.014);if(i===2)bubbles(b,6,.3,.4,.06,240,520);N(b,110,{g:900,k:.35,type:"lp",a:.35,d:.13,amp:.8});T(b,58,{g:120,k:.4,a:.35,d:.12,amp:.6});M(b,240,SKIN,{at:.38,d:.06,amp:.5});M(b,rr(820,940),WOOD,{at:.38,d:.02,amp:.4});N(b,1600,{at:.38,dust:120,d:.1,amp:.5,q:1.4})});
  d("bossRoar",2.8,-14.5,{rev:3,pri:4,gap:.6},b=>{for(const f of[49,52.5,74])T(b,f*1.25,{type:1,g:f*.8,k:.9,a:.12,h:.75,d:.24,amp:.45,am:.55,ar:rr(21,27),vib:.02,vr:4});N(b,520,{g:900,k:.4,a:.14,h:.7,d:.24,amp:.5,q:1.2,am:.6,ar:23});const c=b.slice(),F1=filt("bp",3),F2=filt("bp",4);for(let i=0;i<b.length;i++){if(!(i&31)){const u=min(1,i/S/1.1),m=sin(PI*u);F1.set(330+420*m);F2.set(850+600*m)}b[i]=c[i]*.35+F1.run(c[i])*.4+F2.run(c[i])*.28}T(b,38,{a:.1,h:.7,d:.3,amp:.6});gong(b,note(-24),{at:.06,d:1,amp:.45,a:.01,bend:-.06,k:.4});drive(b,2.1)});
  d("bossSlam",2,-14,{n:2,rev:3,pri:4,gap:.15},b=>{click(b,1);thump(b,33,1.8,.42);N(b,2600,{g:85,k:.14,type:"lp",d:.32,amp:1.2});N(b,1300,{d:.035,amp:.8,q:.6});N(b,1500,{at:.09,dust:170,a:.04,d:.36,amp:.6,q:1.2});M(b,104,PLATE,{d:.3,amp:.3,jit:.03});drive(b,2.2)});
  d("bossPhase",3.2,-15.5,{rev:3,pri:4,gap:1,tuned:1},b=>{for(const s of[-24,-23,-17,-12])T(b,note(s)*.94,{type:1,g:note(s),k:.4,a:.7,h:.05,d:.05,amp:.3,am:.3,ar:17});N(b,300,{g:3600,k:.7,a:.72,h:.02,d:.04,amp:.5,q:.9});lpf(b,2800);for(let i=0;i<9;i++)M(b,150,SKIN,{at:.78*(1-pow(1-i/9,1.7)),d:.04,amp:.15+.05*i});thump(b,38,1.8,.36,.78);N(b,3600,{at:.78,g:200,k:.12,type:"lp",d:.22,amp:1});gong(b,note(-17),{at:.78,d:1,amp:1,bend:-.06,k:.3});hiss(b,.35,.35,.78);drive(b,1.8)});
  d("splash",.8,-27,{n:3},b=>{N(b,2800,{g:650,k:.08,type:"lp",a:.006,d:.12,amp:.8});thump(b,95,.6,.06);bubbles(b,8,.34,.35,.05,380,900);N(b,4600,{type:"hp",a:.03,d:.08,amp:.15})});
  d("root",.8,-27,{n:2},b=>{creak(b,{dur:.36,r0:30,r1:85,f:330,amp:.9});N(b,3300,{a:.05,h:.12,d:.09,amp:.25,q:.8,am:.6,ar:23});thump(b,75,.8,.08,.03);M(b,240,WOOD,{at:.37,d:.03,amp:.6})});
  d("ignite",.7,-28,{n:2,gap:.15},b=>{N(b,4300,{type:"hp",a:.008,d:.035,amp:.45});N(b,330,{at:.05,g:1300,k:.05,type:"lp",a:.025,d:.12,amp:.9});N(b,2300,{at:.06,dust:120,d:.14,amp:.6,q:1.6})});
  d("clear",3,-20,{rev:3,pri:4,gap:1,tuned:1},b=>{[[0,-5],[.14,0],[.28,2],[.42,7],[.56,9]].forEach(([t,s])=>pluck(b,note(s),{at:t,amp:.55,len:1.6}));pluck(b,note(12),{at:.72,amp:.75,len:2.4});pluck(b,note(0),{at:.72,amp:.6,len:2.6});blow(b,note(12),{at:.74,dur:1.15,amp:.28,from:.9});thump(b,58,1,.18,.72);M(b,128,SKIN,{at:.72,d:.09,amp:.4});gong(b,note(-12),{at:.72,d:.7,amp:.35,bend:.03,k:.2})});
  d("reward",2.4,-23,{rev:3,pri:3,gap:.4,tuned:1},b=>{PEN.slice(2,10).forEach((s,i)=>pluck(b,note(s),{at:i*.055,amp:.3+.035*i,len:1.3}));for(const s of[-12,-5,4])T(b,note(s),{a:.2,h:.1,d:.4,amp:.24,vib:.003,vr:5});blow(b,note(16),{at:.46,dur:.7,amp:.22,from:.94});N(b,5200,{type:"hp",a:.3,d:.25,amp:.06})});
  d("doors",2.2,-22,{rev:3,pri:3,gap:.5},b=>{creak(b,{dur:.62,r0:20,r1:52,f:210,amp:.7});links(b,8,.6,.1,.05,1700,3200);N(b,190,{a:.25,h:.3,d:.12,amp:.5,q:1});thump(b,46,1.3,.24,.68);N(b,900,{at:.68,g:160,k:.06,type:"lp",d:.13,amp:.8});gong(b,note(-17),{at:.7,d:.8,amp:.4,bend:-.03,k:.2})});
  d("travel",2.2,-24,{rev:3,pri:3,gap:.5,tuned:1},b=>{W(b,{dur:1.1,f:[260,1700,240],pk:.4,q:.8,wob:.08});W(b,{dur:.9,at:.1,f:[90,300,90],pk:.4,q:.8,amp:.8});[7,4,2,0].forEach((s,i)=>pluck(b,note(s),{at:.22+i*.09,amp:.35,len:1.5}))});
  d("boon",2.6,-21,{rev:3,pri:3,gap:.4,tuned:1},b=>{[0,4,7,9,12,16].forEach((s,i)=>pluck(b,note(s),{at:i*.07,amp:.42,len:1.9}));blow(b,note(12),{at:.4,dur:.35,amp:.3,from:.92});blow(b,note(16),{at:.72,dur:1.1,amp:.32,from:.95});[-12,-5,0,4].forEach((s,i)=>{for(const q of[.997,1.004])T(b,note(s)*q,{a:.35,h:.25,d:.4,amp:.13,vib:.005,vr:4.6+i*.3})});thump(b,62,.7,.15);hiss(b,.05,.4,.42)});
  d("gearUp",1.4,-23,{rev:2,pri:3,gap:.4,tuned:1},b=>{N(b,900,{d:.03,amp:.6,q:.8});M(b,860,PLATE,{at:.03,d:.07,amp:.5});click(b,.5,.03);M(b,1180,PLATE,{at:.15,d:.09,amp:.45});click(b,.6,.15);thump(b,120,.7,.05,.15);pluck(b,note(7),{at:.24,amp:.5,len:1});pluck(b,note(12),{at:.31,amp:.55,len:1.3})});
  d("shop",1.3,-25,{rev:2,pri:2,gap:.4},b=>{for(let i=0;i<5;i++)M(b,rr(2600,3500),COIN,{at:i*.065+rr(0,.03),d:.12,amp:rr(.25,.5)});M(b,240,WOOD,{at:.36,d:.03,amp:.7});for(let i=0;i<4;i++)M(b,rr(760,1100),WOOD,{at:.42+i*.05,d:.012,amp:.5});pluck(b,note(12),{at:.62,amp:.4,len:.8})});
  d("uiHover",.08,-41,{n:3,gap:.045,rev:0,pri:0,ui:1},b=>{M(b,rr(1250,1400),WOOD,{d:.007,amp:1})});
  d("uiClick",.35,-33,{n:2,rev:0,ui:1},b=>{M(b,620,WOOD,{d:.016,amp:.9});M(b,1240,WOOD,{at:.004,d:.008,amp:.4});pluck(b,note(12),{amp:.16,len:.4})});
  d("uiOpen",.7,-32,{gap:.15,rev:1,ui:1},b=>{W(b,{dur:.22,f:[900,2600,1500],amp:.4});pluck(b,note(7),{at:.03,amp:.45,len:.6});pluck(b,note(12),{at:.1,amp:.45,len:.7})});
  d("uiClose",.6,-33,{gap:.15,rev:1,ui:1},b=>{W(b,{dur:.2,f:[2000,1200,600],amp:.4});pluck(b,note(12),{amp:.4,len:.5});pluck(b,note(7),{at:.07,amp:.45,len:.6})});
  d("warn",.3,-27.5,{gap:.25,rev:0,ui:1},b=>{for(const t of[0,.085]){M(b,196,WOOD,{at:t,d:.026,amp:1});T(b,98,{at:t,d:.03,amp:.6})}});
  d("levelUp",3.2,-19,{rev:3,pri:4,gap:.8,tuned:1},b=>{PEN.forEach((s,i)=>pluck(b,note(s-5),{at:i*.045,amp:.3,len:1.4}));[[.5,7,.22],[.72,9,.22],[.94,12,1.5]].forEach(([t,s,l])=>blow(b,note(s),{at:t,dur:l,amp:.4,from:.93}));for(const s of[-12,-5,0,4])T(b,note(s),{at:.5,a:.3,h:.4,d:.4,amp:.16,vib:.004,vr:5});thump(b,55,1.1,.2,.5);thump(b,55,1.2,.22,.94);gong(b,note(-12),{at:.94,d:.9,amp:.4,bend:.03,k:.2});hiss(b,.16,.4,.94)});
  /* ---- the eight travellers, the kitchen and the signals of a fight ---- */
  d("staff",.4,-27,{n:5,rev:0},b=>{W(b,{dur:rr(.2,.26),f:[260,rr(1000,1400),380],q:1,pk:.55});M(b,rr(610,700),PLATE,{at:.03,d:.06,amp:.16,jit:.03});M(b,rr(300,340),WOOD,{at:.03,d:.03,amp:.4})});
  d("staffGrow",1,-23,{n:2,pri:2},b=>{T(b,84,{g:235,k:.22,a:.05,h:.18,d:.06,amp:.5,fm:1.1,fr:2.76,fd:.4});W(b,{dur:.45,f:[180,700,1500],pk:.8,q:1,amp:.6});M(b,410,PLATE,{at:.32,d:.22,amp:.45,jit:.02});thump(b,62,1.2,.14,.32);N(b,1800,{at:.32,g:300,k:.03,type:"lp",d:.06,amp:.7})});
  d("rake",.55,-25,{n:4},b=>{for(let i=0;i<9;i++){const t=.02+i*.013+rr(0,.006);M(b,rr(1500,2600),PLATE,{at:t,d:.02,amp:rr(.12,.3),jit:.05});N(b,rr(1600,2600),{at:t,d:.012,amp:.35,q:1.6})}N(b,1300,{at:.03,dust:420,a:.02,h:.08,d:.05,amp:.7,q:1.2});W(b,{dur:.3,f:[160,560,200],pk:.4,amp:.6});thump(b,96,.7,.05,.03)});
  d("belly",.7,-22,{n:3,pri:2},b=>{T(b,150,{g:62,k:.05,a:.003,d:.13,amp:1.2,vib:.16,vr:13});M(b,104,SKIN,{d:.1,amp:.6});N(b,500,{type:"lp",d:.03,amp:.7});W(b,{at:.03,dur:.25,f:[420,220,110],pk:.2,amp:.4})});
  d("munch",.7,-28,{n:3,gap:.2},b=>{for(let i=0;i<3;i++){const t=i*.17+rr(0,.02);N(b,rr(900,1300),{at:t,dust:900,d:.03,amp:1,q:.9});N(b,2600,{at:t+.012,dust:500,d:.025,amp:.5,q:1});M(b,rr(240,300),WOOD,{at:t,d:.012,amp:.5});T(b,150,{at:t+.05,g:95,k:.03,d:.025,amp:.3})}});
  d("curtain",1.1,-26,{n:2,rev:2,tuned:1,gap:.15},b=>{W(b,{dur:.6,f:[500,1900,900],pk:.35,q:.7,wob:.12,wr:14});W(b,{at:.05,dur:.5,f:[2600,5200,3000],pk:.4,q:1.2,amp:.25});for(let i=0;i<9;i++)M(b,rr(1900,3300),STONE,{at:.05+i*.04+rr(0,.02),d:.05,amp:rr(.08,.2)});M(b,note(0),STONE,{at:.12,d:.4,amp:.35,a:.004});M(b,note(7),STONE,{at:.2,d:.4,amp:.3,a:.004})});
  d("water",.8,-25,{n:4},b=>{N(b,2400,{g:480,k:.1,type:"lp",a:.008,d:.14,amp:.9});W(b,{dur:.4,f:[300,900,350],pk:.3,q:.8,amp:.6});bubbles(b,9,.36,.35,.04,320,820);thump(b,88,.6,.07);N(b,4800,{type:"hp",a:.03,d:.09,amp:.14})});
  d("moon",1.6,-26,{n:2,rev:3,tuned:1,gap:.2},b=>{[[0,0],[.05,7],[.1,14]].forEach(([t,s])=>{T(b,note(s+12),{at:t,a:.07,d:.3,amp:.32,vib:.003,vr:4});M(b,note(s+12),STONE,{at:t,d:.5,amp:.18,a:.005})});bubbles(b,3,.4,.12,.15,700,1200);N(b,3000,{a:.15,d:.22,amp:.05,q:.8})});
  d("bone",.35,-26,{n:5,rev:0},b=>{const f=rr(980,1350);M(b,f,WOOD,{d:.018,amp:1});M(b,f*1.31,WOOD,{at:rr(.022,.04),d:.014,amp:.7});click(b,.7);N(b,2900,{d:.008,amp:.6});W(b,{dur:.09,f:[1500,3800,2600],amp:.35})});
  d("paper",.5,-29,{n:4,rev:0},b=>{for(let i=0;i<5;i++)W(b,{at:i*.045+rr(0,.02),dur:rr(.05,.08),f:[2200,rr(3600,5600),2400],q:.9,pk:.3,amp:rr(.4,1)});N(b,3200,{dust:500,a:.01,h:.1,d:.05,amp:.35,q:1})});
  d("clone",.7,-26,{n:3,gap:.12},b=>{for(let i=0;i<3;i++){const t=i*.06;T(b,260+80*i,{at:t,g:760+160*i,k:.03,a:.002,d:.035,amp:.6});N(b,1500,{at:t,d:.012,amp:.5,q:.8})}W(b,{dur:.3,f:[600,2400,900],pk:.4,amp:.5});pluck(b,rr(620,680),{at:.02,amp:.4,len:.5})});
  d("somersault",.8,-27,{n:3,rev:1},b=>{W(b,{dur:.55,f:[300,1500,420],pk:.45,q:.9,wob:.3,wr:9});W(b,{at:.08,dur:.4,f:[1500,3600,1300],pk:.5,q:1.2,amp:.3,wob:.2,wr:9});T(b,300,{g:760,k:.16,a:.05,d:.08,amp:.16,vib:.03,vr:9})});
  d("fan",.6,-26,{n:4},b=>{W(b,{dur:.42,f:[170,rr(760,980),240],pk:.4,q:.75});W(b,{at:.03,dur:.3,f:[1300,3000,1500],pk:.4,q:1.1,amp:.3});N(b,4600,{dust:360,a:.03,h:.05,d:.06,amp:.4,q:1})});
  d("fanBig",1.5,-20,{n:2,rev:2,pri:3,gap:.2},b=>{W(b,{dur:1.15,f:[120,900,170],pk:.28,q:.65,wob:.14,wr:6});W(b,{dur:.9,at:.06,f:[900,3400,900],pk:.3,q:1,amp:.35,wob:.12,wr:8});T(b,82,{g:44,k:.12,a:.03,d:.2,amp:.9});N(b,4400,{dust:700,a:.06,h:.2,d:.16,amp:.45,q:1});drive(b,1.3)});
  d("rain",1.4,-28,{n:2,rev:2,gap:.3},b=>{N(b,4300,{dust:900,a:.15,h:.5,d:.16,amp:1,q:1.4});N(b,5600,{type:"hp",a:.2,h:.45,d:.16,amp:.1});for(let i=0;i<8;i++){const f=rr(900,1700);T(b,f,{at:.1+R()*.8,g:f*1.4,k:.02,d:.015,amp:.16})}});
  d("leaf",.5,-29,{n:4,rev:0},b=>{N(b,3700,{dust:650,a:.008,h:.05,d:.06,amp:.9,q:1});W(b,{dur:.24,f:[900,2600,1200],pk:.35,amp:.6});M(b,rr(700,820),WOOD,{d:.012,amp:.35})});
  d("sutra",1.5,-27,{n:3,rev:3,tuned:1,gap:.2},b=>{/* a wordless hum between two vowels, with one tap of the wooden fish */
    for(const s of[-12,-5,-12.06])T(b,note(s),{type:1,a:.1,h:.6,d:.16,amp:.4,vib:.006,vr:4.7});const c=b.slice(),F1=filt("bp",5),F2=filt("bp",6);b.fill(0);for(let i=0;i<b.length;i++){if(!(i&31)){const u=min(1,i/S/.9);F1.set(330+330*sin(PI*u));F2.set(760+420*sin(PI*u))}b[i]=c[i]*.06+F1.run(c[i])*.55+F2.run(c[i])*.3}M(b,515,[[1,1,1],[2.1,.25,.4]],{d:.045,amp:.35})});
  d("woodfish",.3,-26,{n:5,rev:1,gap:.05},b=>{const f=rr(470,560);M(b,f,[[1,1,1],[2.08,.28,.45],[3.4,.1,.2]],{d:.045,amp:1});T(b,f*.5,{g:f*.47,k:.02,d:.03,amp:.35});click(b,.25)});
  d("lotus",1.7,-24,{n:2,rev:3,pri:2,tuned:1,gap:.2},b=>{[0,4,7,12,16,19].forEach((s,i)=>pluck(b,note(s+7),{at:i*.05,amp:.26,len:1.2,bright:.4}));for(const s of[0,7,16])T(b,note(s),{a:.18,h:.15,d:.3,amp:.26,vib:.004,vr:4.8});W(b,{dur:.7,f:[600,2600,1400],pk:.45,q:.8,amp:.22});blow(b,note(19),{at:.3,dur:.7,amp:.14,from:.96})});
  d("ringstaff",.7,-26,{n:4,rev:1},b=>{links(b,16,.2,.42,0,2900,5600);links(b,6,.18,.2,.16,3000,5000);M(b,rr(1180,1260),STONE,{d:.18,amp:.3});M(b,250,WOOD,{d:.03,amp:.6});thump(b,110,.5,.04)});
  d("bowGold",.9,-22,{n:3,pri:2},b=>{K(b,104,{damp:.972,bright:.9,amp:1.1});click(b,.9);thump(b,84,.9,.08);W(b,{at:.01,dur:.34,f:[900,3400,1100],pk:.22,amp:.7});M(b,rr(1750,1850),GLASS,{at:.012,d:.16,amp:.3});M(b,330,WOOD,{d:.02,amp:.5});drive(b,1.25)});
  d("hound",.5,-25,{n:4,gap:.15},b=>{const f=rr(230,270);for(const[t,k]of[[0,1],[.14,.8]]){T(b,f*k,{at:t,type:1,g:f*.55*k,k:.05,a:.006,h:.03,d:.03,amp:.8,am:.5,ar:43});N(b,1500,{at:t,a:.004,h:.02,d:.03,amp:.4,q:1.2})}const c=b.slice(),F1=filt("bp",3),F2=filt("bp",4);F1.set(720);F2.set(1500);for(let i=0;i<b.length;i++)b[i]=c[i]*.15+F1.run(c[i])*.6+F2.run(c[i])*.35});
  d("eye",.9,-25,{n:2,rev:2,pri:2,gap:.15},b=>{T(b,420,{g:1460,k:.09,a:.01,h:.05,d:.1,amp:.4,fm:.7,fr:2,fd:.2});M(b,2090,GLASS,{at:.12,d:.22,amp:.35});M(b,1395,STONE,{at:.12,d:.3,amp:.35});W(b,{dur:.2,f:[900,4200,3000],pk:.7,amp:.4});thump(b,100,.4,.05,.12)});
  d("brush",.5,-28,{n:5,rev:0},b=>{const u=rr(.8,1.2);N(b,1500*u,{g:3000*u,k:.1,a:.03,h:.1,d:.05,amp:1,q:.8,am:.45,ar:rr(34,52)});N(b,420,{a:.02,h:.08,d:.05,amp:.45,q:1});bubbles(b,2,.1,.18,.14,420,700);M(b,520,WOOD,{at:.0,d:.01,amp:.25})});
  d("page",.4,-30,{n:4,rev:0},b=>{W(b,{dur:.16,f:[1100,rr(3000,4200),1700],pk:.55,q:.8});W(b,{at:.13,dur:.1,f:[2600,1600,900],pk:.2,q:1,amp:.8});N(b,2600,{at:.13,d:.01,amp:.5})});
  d("stamp",.6,-22,{n:3,pri:2},b=>{thump(b,72,1.2,.1);M(b,196,WOOD,{d:.04,amp:.9});N(b,1500,{g:300,k:.02,type:"lp",d:.03,amp:.9});click(b,.6);N(b,900,{at:.05,a:.02,d:.05,amp:.25,q:1.4});drive(b,1.4)});
  d("chainGhost",.9,-26,{n:3,rev:2,gap:.12},b=>{links(b,14,.4,.4,0,1500,3300);T(b,310,{g:190,k:.3,a:.1,h:.12,d:.16,amp:.3,vib:.03,vr:5.5});T(b,467,{g:287,k:.3,a:.13,h:.1,d:.15,amp:.14,vib:.035,vr:6});W(b,{dur:.6,f:[300,900,260],amp:.4,wob:.2,wr:7})});
  d("gong",3,-20,{n:3,rev:3,pri:3,tuned:1,gap:.15},b=>{gong(b,note(-12),{d:1.1,amp:1,bend:-.04,k:.25});thump(b,70,.7,.1);N(b,700,{type:"lp",d:.03,amp:.5});hiss(b,.12,.25)});
  d("cook",2,-25,{n:2,rev:1,pri:2,gap:.6,tuned:1},b=>{N(b,4800,{dust:700,a:.05,h:.8,d:.25,amp:.7,q:1});N(b,5600,{type:"hp",a:.06,h:.6,d:.25,amp:.12});bubbles(b,22,1.4,.4,.15,260,620);for(const t of[.0,.16,.5,.62,.74])M(b,rr(620,760),WOOD,{at:t,d:.016,amp:.6});M(b,900,PLATE,{at:.02,d:.09,amp:.2});[0,4,7].forEach((s,i)=>pluck(b,note(s+7),{at:.95+i*.09,amp:.4,len:.8}))});
  d("ingredient",.7,-28,{n:3,rev:1,gap:.08,tuned:1},b=>{T(b,300,{g:620,k:.025,d:.03,amp:.5});pluck(b,note(7),{at:.02,amp:.5,len:.5});pluck(b,note(12),{at:.09,amp:.55,len:.7});N(b,3400,{dust:300,d:.04,amp:.3})});
  d("procArm",1.5,-20,{n:2,rev:2,pri:4,gap:.4,tuned:1},b=>{/* a run up the zither into one drum */
    PEN.slice(0,8).forEach((s,i)=>pluck(b,note(s),{at:i*.026,amp:.34+.04*i,len:1.2,bright:.75}));W(b,{dur:.26,f:[500,2600,3600],pk:.85,amp:.35});thump(b,74,1.1,.11,.215);M(b,150,SKIN,{at:.215,d:.07,amp:.5});gong(b,note(0),{at:.215,d:.42,amp:.5,bend:.06,k:.07});hiss(b,.16,.2,.215)});
  d("procHit",1.7,-17.5,{n:2,rev:2,pri:4,gap:.2,tuned:1},b=>{click(b,1.1);M(b,1180,WOOD,{d:.014,amp:.8});thump(b,50,1.5,.2);M(b,104,SKIN,{d:.12,amp:.6});N(b,4200,{g:400,k:.05,type:"lp",d:.09,amp:.8});gong(b,note(0),{d:.6,amp:.55,bend:.07,k:.05});hiss(b,.3,.28);[0,7,12].forEach(s=>pluck(b,note(s),{amp:.35,len:1.6,bright:.8}));drive(b,1.6)});
  d("lockOn",.3,-28,{n:2,rev:0,gap:.09,ui:1},b=>{M(b,1040,WOOD,{d:.014,amp:.9});click(b,.4);M(b,1390,WOOD,{at:.055,d:.016,amp:1});pluck(b,note(24),{at:.055,amp:.2,len:.3})});
  /* ---- the weight of a blow. Swings: a whip for the light hand, a heave that swells until the hit for the heavy one, a war drum before an art ---- */
  d("whip",.19,-34,{n:5,rev:0,pri:0,gap:.04},b=>{const u=rr(.92,1.1);W(b,{dur:.13,f:[900*u,3200*u,1300],pk:.5,q:1.1});W(b,{dur:.1,at:.015,f:[420,1100,500],pk:.5,q:1,amp:.4})});
  d("heave",.62,-31,{n:4,rev:0,pri:1,gap:.05},b=>{W(b,{dur:.56,f:[95,rr(430,520),150],q:.8,pk:.74});W(b,{dur:.42,at:.12,f:[380,1500,420],q:1.2,amp:.3,pk:.72});T(b,48,{g:82,k:.2,a:.3,h:.08,d:.05,amp:.35});N(b,900,{a:.3,h:.08,d:.05,amp:.12,q:.8,am:.5,ar:21})});
  d("artDrum",1.2,-22,{n:2,rev:2,pri:3,gap:.2},b=>{for(const[t,a]of[[0,.55],[.075,.7],[.15,1]]){T(b,170,{at:t,g:62,k:.022,d:.13,amp:1.1*a});M(b,112,SKIN,{at:t,d:.09,amp:.5*a});N(b,1500,{at:t,g:420,k:.02,type:"lp",d:.02,amp:.5*a})}W(b,{at:.1,dur:.6,f:[200,900,2600],pk:.7,q:.9,amp:.22});drive(b,1.3)});
  d("weave",.6,-30,{n:2,rev:2,pri:1,gap:.08,tuned:1},b=>{[12,19,24].forEach((s,i)=>M(b,note(s),STONE,{at:i*.035,d:.2,amp:.5-.08*i,a:.002}));W(b,{dur:.24,f:[900,3600,5200],pk:.8,q:1.2,amp:.3})});
  /* the floor under a finisher: a crack, a sunk drum and stones that settle */
  d("deep4",1.3,-20,{n:4,gap:.08,rev:1,pri:3},(b,i)=>{if(i===1)thump(b,62,1,.14,.075);if(i===2)creak(b,{at:.02,dur:.2,r0:150,r1:30,f:380,amp:.5});if(i===3)M(b,88,SKIN,{d:.2,amp:.8});click(b,.8);T(b,190,{g:92,k:.02,d:.1,amp:.9});thump(b,rr(47,51)*[1,.86,1.28,1.1][i],1.5,[.2,.18,.13,.22][i]);N(b,2400,{g:150,k:.05,type:"lp",d:.1,amp:1});M(b,rr(430,500),WOOD,{at:.004,d:.03,amp:.6});N(b,1500,{at:.06,dust:150,a:.02,d:.16,amp:.5,q:1.3});drive(b,1.8)});
  /* the dry crack that stands alone in front of the silence */
  d("snap",.07,-22,{n:3,gap:.05,rev:0,pri:4},b=>{click(b,1.4);const w=rr(1050,1200);M(b,w,WOOD,{d:.007,amp:1});M(b,w*1.21,WOOD,{at:.002,d:.005,amp:.6});T(b,420,{g:120,k:.008,d:.01,amp:.9})});
  d("deep5",3,-15,{n:2,gap:.2,rev:2,pri:5,tuned:1},b=>{click(b,1);T(b,230,{g:88,k:.03,d:.22,amp:1});thump(b,39,1.7,.42);M(b,86,SKIN,{d:.24,amp:.6});N(b,3600,{g:110,k:.1,type:"lp",d:.26,amp:1.1});N(b,1300,{d:.03,amp:.7,q:.6});gong(b,note(-24),{d:.9,amp:.6,bend:-.05,k:.3});N(b,1500,{at:.12,dust:140,a:.05,d:.42,amp:.5,q:1.2});W(b,{at:.05,dur:1.8,f:[260,170,80],pk:.1,q:.7,amp:.35});drive(b,2)});
  d("deepU",4.6,-10.8,{n:2,gap:.4,rev:3,pri:5,tuned:1},b=>{click(b,1.2);T(b,260,{g:84,k:.04,d:.34,amp:1.1});thump(b,34,1.9,.6);M(b,74,SKIN,{d:.34,amp:.7});N(b,4600,{g:90,k:.16,type:"lp",d:.42,amp:1.2});N(b,1300,{d:.04,amp:.8,q:.6});gong(b,note(-24),{d:1.5,amp:.9,bend:-.06,k:.4});gong(b,note(-12),{at:.01,d:1,amp:.4,bend:-.03,k:.3});hiss(b,.35,.45);
    T(b,120,{at:.19,g:52,k:.03,d:.28,amp:.8});N(b,1500,{at:.16,dust:170,a:.06,d:.6,amp:.55,q:1.2});W(b,{at:.05,dur:3,f:[320,190,70],pk:.08,q:.7,amp:.4});drive(b,2.2)});
  /* criticals in a row climb a ladder of five notes: wood, wood on stone, stone, bronze, and the home note with everything */
  d("lad2",.6,-24.5,{n:2,gap:.06,rev:1,pri:4,tuned:1},(b,i)=>{if(i)pluck(b,note(16),{amp:.8,len:.6,bright:.8});M(b,note(16),WOOD,{d:.05,amp:1});M(b,note(16),STONE,{d:.14,amp:.4});click(b,.3)});
  d("lad3",1,-22.7,{n:2,gap:.06,rev:2,pri:4,tuned:1},(b,i)=>{if(i){pluck(b,note(19),{amp:.9,len:.9,bright:.8});pluck(b,note(12),{amp:.6,len:.9,bright:.7})}M(b,note(19),STONE,{d:.34,amp:1});M(b,note(7),STONE,{d:.3,amp:.4});M(b,note(19),WOOD,{d:.02,amp:.5});click(b,.3)});
  d("lad4",1.4,-21.2,{n:2,gap:.06,rev:2,pri:4,tuned:1},(b,i)=>{if(i)for(const s of[9,16,21])pluck(b,note(s),{amp:.6,len:1.3,bright:.85});gong(b,note(21),{d:.42,amp:.8,bend:.03,k:.05});M(b,note(21),STONE,{d:.4,amp:.6});M(b,note(9),STONE,{d:.4,amp:.45});click(b,.4)});
  d("lad5",3.2,-19.5,{gap:.1,rev:3,pri:5,tuned:1},b=>{gong(b,note(12),{d:.9,amp:.8,bend:.04,k:.06});gong(b,note(0),{d:1.2,amp:.6,bend:-.02,k:.2});[0,7,12,16,24].forEach((s,i)=>pluck(b,note(s),{at:i*.012,amp:.4,len:2,bright:.8}));M(b,note(24),STONE,{d:.6,amp:.5});hiss(b,.14,.3)});
  /* the ground bursts: wet ink and a drum; the last one goes all the way down */
  d("burst3",1.1,-20.5,{n:3,gap:.08,rev:1,pri:4},b=>{click(b,.7);T(b,210,{g:96,k:.02,d:.11,amp:1});thump(b,54,1.3,.18);N(b,2100,{g:240,k:.06,type:"lp",d:.11,amp:1.1});bubbles(b,5,.12,.35,.03,240,520);N(b,1700,{at:.05,dust:160,a:.02,d:.14,amp:.45,q:1.2});drive(b,1.7)});
  d("burst5",3,-15,{n:2,gap:.2,rev:2,pri:5},b=>{click(b,1.1);T(b,250,{g:86,k:.03,d:.26,amp:1.1});thump(b,36,1.8,.48);M(b,82,SKIN,{d:.26,amp:.6});N(b,4200,{g:110,k:.12,type:"lp",d:.3,amp:1.2});N(b,1500,{at:.1,dust:170,a:.05,d:.45,amp:.55,q:1.2});W(b,{at:.04,dur:1.6,f:[300,200,80],pk:.1,q:.7,amp:.4});drive(b,2.1)});
  /* a shot batted back: wood on bronze, bright and short */
  /* ---- the moments of the new fight. perfect: a breath drawn in and three bright notes that rise. counterHit: the blade leaves the sheath, then the floor. plateHit: hammer on iron, short.
     plateBreak: iron cracks, a bronze disc falls, the great drum under it. deadly: a low horn and two drum beats, the only horn in a fight. deadlyNow: a bright ring of steel, the last moment to dodge.
     litUp: two plucked notes, short, a step higher for every further button. felled: one great thud for a whole crowd ---- */
  d("perfect",1.3,-18.5,{n:2,rev:2,pri:4,gap:.15,tuned:1},b=>{W(b,{dur:.24,f:[500,3800,5200],pk:.75,q:1.2,amp:.8});[[0,7],[.06,14],[.12,19],[.18,26]].forEach(([t,s],i)=>{M(b,note(s),GLASS,{at:t+.02,d:.22+.06*i,amp:.34+.08*i});pluck(b,note(s),{at:t+.02,amp:.3,len:.9,bright:.8})});M(b,note(31),STONE,{at:.22,d:.4,amp:.3,a:.004});thump(b,72,.7,.12,.02)});
  d("counterHit",1.3,-17,{n:2,rev:1,pri:4,gap:.2},b=>{W(b,{dur:.16,f:[2600,6800,5200],pk:.7,q:2.4,amp:.55});M(b,rr(1850,1950),PLATE,{at:.02,d:.3,amp:.3,jit:.01,a:.004});click(b,1.3,.03);T(b,240,{at:.03,g:88,k:.02,d:.1,amp:1});thump(b,50,1.5,.2,.03);M(b,96,SKIN,{at:.03,d:.16,amp:.7});N(b,3600,{at:.03,g:300,k:.05,type:"lp",d:.09,amp:.9});drive(b,1.6)});
  d("plateHit",.6,-22,{n:4,gap:.05,rev:1,pri:2},b=>{const f=rr(500,620);click(b,1.1);M(b,f,PLATE,{d:.13,amp:.7,jit:.015});M(b,f*2.42,PLATE,{d:.05,amp:.35,jit:.02});M(b,230,WOOD,{d:.03,amp:.9});thump(b,96,.9,.06);links(b,2,.05,.12,.01)});
  d("plateBreak",2,-15.5,{n:2,rev:2,pri:5,gap:.3},b=>{click(b,1.5);N(b,2600,{g:500,k:.05,d:.05,amp:1.2,q:.6});M(b,410,PLATE,{d:.3,amp:.7,jit:.03});M(b,283,PLATE,{at:.012,d:.4,amp:.5,jit:.03});thump(b,46,1.7,.28);M(b,84,SKIN,{d:.24,amp:.8});links(b,16,.55,.34,.05,1200,4200);shards(b,14,.6,.2,.04,1800,5200);gong(b,155,{at:.02,d:.7,amp:.5,bend:.09,k:.08});N(b,1500,{at:.06,dust:160,a:.02,d:.25,amp:.6,q:1.2});drive(b,1.7)});
  d("deadly",1.1,-18.5,{n:2,rev:2,pri:5,gap:.35},(b,i)=>{const f=[116.5,110][i];blow(b,f,{dur:.62,amp:.8,from:.8});blow(b,f*1.5,{at:.03,dur:.55,amp:.45,from:.8});thump(b,58,1.4,.16);thump(b,58,1.6,.2,.17);M(b,120,SKIN,{d:.12,amp:.7});M(b,120,SKIN,{at:.17,d:.14,amp:.8});click(b,.5);click(b,.5,.17)});
  d("deadlyNow",.7,-18,{n:2,rev:1,pri:5,gap:.12},b=>{const f=rr(1480,1540);click(b,1);M(b,f,PLATE,{d:.16,amp:.6,a:.001});M(b,f*1.5,GLASS,{d:.14,amp:.5});W(b,{dur:.2,f:[900,4200,1800],pk:.3,q:1.5,amp:.5});T(b,f*.5,{g:f*.56,k:.05,d:.08,amp:.3})});
  d("litUp",.75,-22.5,{n:3,gap:.03,rev:1,pri:3,tuned:1},(b,i)=>{pluck(b,note(12),{amp:.6,len:.5,bright:.85});pluck(b,note(19),{at:.055,amp:.7,len:.7,bright:.9});M(b,note(24),STONE,{at:.055,d:.16,amp:[.4,.5,.35][i],a:.002});M(b,note(0),WOOD,{d:.02,amp:.5});click(b,.3)});
  /* backNow: one small bronze bell, struck and damped, the moment to strike back. strikeBack: steel on steel, then a deep temple bell and the great drum. backHit: the ground gives way */
  d("backNow",.5,-22,{n:2,rev:1,pri:4,gap:.12,tuned:1},b=>{click(b,.7);M(b,note(24),PLATE,{d:.12,amp:.5,a:.001});M(b,note(31),GLASS,{at:.03,d:.16,amp:.5,a:.001})});
  d("strikeBack",2.6,-14.5,{n:2,rev:2,pri:5,gap:.3,tuned:1},b=>{click(b,1.6);const f=rr(1180,1240);M(b,f,PLATE,{d:.2,amp:.6,jit:.012});M(b,f*1.51,PLATE,{at:.004,d:.12,amp:.4,jit:.02});W(b,{dur:.2,f:[5200,2400,900],pk:.15,q:1.4,amp:.6});
    M(b,note(-12),GONG,{at:.05,d:1.5,amp:.75,a:.002});M(b,note(0),GONG,{at:.05,d:1.1,amp:.5,a:.002});gong(b,110,{at:.05,d:1.2,amp:.55,bend:.03});thump(b,44,1.9,.32,.05);M(b,72,SKIN,{at:.05,d:.3,amp:1});T(b,190,{at:.05,g:62,k:.03,d:.14,amp:.9});shards(b,10,.5,.18,.05,1800,5000);drive(b,1.6)});
  d("backHit",1.3,-15.5,{n:2,rev:1,pri:5,gap:.3},(b,i)=>{click(b,1.2);T(b,210,{g:56,k:.035,d:.16,amp:1.1});thump(b,[42,45][i],2,.34);M(b,70,SKIN,{d:.26,amp:1});N(b,2600,{g:180,k:.06,type:"lp",d:.14,amp:1.2});N(b,1400,{at:.05,dust:200,a:.02,d:.22,amp:.6,q:1.2});drive(b,1.8)});
  /* cutOff: a string that snaps, a wooden clapper, two damped notes that fall. plateDrop: a loose plate, once on the edge and once flat on the floor */
  d("cutOff",.6,-19.5,{n:2,rev:1,pri:4,gap:.12,tuned:1},(b,i)=>{click(b,1.2);M(b,[760,810][i],WOOD,{d:.05,amp:1});N(b,2800,{d:.02,amp:.7,q:.8});pluck(b,note(19),{at:.015,amp:.6,len:.16,bright:.95});pluck(b,note(12),{at:.075,amp:.65,len:.2,bright:.8});T(b,420,{at:.01,g:130,k:.05,d:.08,amp:.5});thump(b,92,1.1,.09,.01)});
  d("plateDrop",1,-21,{n:2,rev:1,pri:3,gap:.15},(b,i)=>{const f=[430,470][i];M(b,f,PLATE,{at:.02,d:.09,amp:.5,jit:.02});M(b,f*1.12,PLATE,{at:.3,d:.12,amp:.8,jit:.02});M(b,f,PLATE,{at:.4,d:.2,amp:.6,jit:.02});thump(b,105,.7,.07,.3);links(b,5,.2,.22,.4)});
  d("felled",1.5,-17,{n:2,rev:1,pri:4,gap:.25},(b,i)=>{click(b,.9);T(b,170,{g:70,k:.03,d:.14,amp:1});thump(b,[44,48][i],1.7,.3);M(b,78,SKIN,{d:.28,amp:.9});M(b,78,SKIN,{at:.07,d:.2,amp:.5});N(b,1800,{g:140,k:.07,type:"lp",d:.16,amp:1.1});N(b,1300,{at:.07,dust:180,a:.03,d:.2,amp:.6,q:1.2});gong(b,130,{at:.01,d:.5,amp:.3,bend:.04});drive(b,1.7)});
  d("tock",.7,-19.5,{n:4,gap:.035,rev:1,pri:3},b=>{const w=rr(960,1040);click(b,1.2);M(b,w,WOOD,{d:.022,amp:1});M(b,w*1.5,WOOD,{at:.003,d:.012,amp:.6});M(b,w*1.26,STONE,{d:.13,amp:.55});gong(b,w*.75,{d:.13,amp:.35,bend:.05,k:.03});thump(b,150,.7,.03);W(b,{at:.03,dur:.26,f:[1200,3600,1800],pk:.25,q:1.3,amp:.3})});
  d("land",.4,-27,{n:3,gap:.05,rev:0,pri:1},b=>{thump(b,rr(78,92),1.1,.06);N(b,700,{g:220,k:.03,type:"lp",d:.04,amp:.9});N(b,1500,{at:.02,dust:260,d:.07,amp:.4,q:1.2})});
  d("found",1.3,-27,{rev:2,pri:2,gap:.5,tuned:1},b=>{[12,16,19,24].forEach((s,i)=>pluck(b,note(s),{at:i*.06,amp:.4,len:.8,bright:.7}));M(b,note(24),STONE,{at:.18,d:.3,amp:.3,a:.003})});
  /* one of the further criticals of a blast: two dry blocks of wood, no drum, gone before the next one comes */
  d("critPop",.085,-21,{n:4,gap:0,rev:0,pri:3},b=>{const w=rr(800,850);click(b,.55,0,2600);M(b,w,WOOD,{d:.012,amp:1});M(b,w*1.19,WOOD,{at:.0025,d:.009,amp:.55});T(b,w*.75,{g:w*.36,k:.006,a:.0008,d:.009,amp:.8});N(b,2400,{g:700,k:.006,type:"lp",d:.006,amp:.7});lpf(b,5200)});
  /* ---- the great foes ---- */
  const cymb=(b,f,o={})=>{const{at=0,amp=1,d=.4,bright=1}=o;for(const q of[1,1.31,1.77,2.26,2.93])M(b,f*q*rr(.99,1.01),PLATE,{at,d:d*pow(.82,q),amp:amp*.2,jit:.035,bright});N(b,7200,{at,type:"hp",a:.001,d:d*.55,amp:amp*.42*bright});N(b,3600,{at,d:d*.4,amp:amp*.5,q:.7})};
  d("cymbalClash",2.2,-19,{n:3,rev:2,pri:3,gap:.08},b=>{const f=rr(560,610);click(b,.8);cymb(b,f,{d:.5});cymb(b,f*1.04,{at:rr(.006,.012),d:.55,amp:.8});thump(b,140,.5,.04);N(b,5200,{at:.03,a:.03,d:.3,amp:.12,am:.5,ar:rr(17,23)})});
  d("cymbalShut",1.8,-16.5,{n:2,rev:2,pri:4,gap:.3},b=>{/* two great lids meet, the ring is choked and stays inside */
    click(b,.9);cymb(b,410,{d:.085});M(b,196,PLATE,{d:.24,amp:.55,jit:.01,beat:.012});thump(b,46,1.6,.26);M(b,92,SKIN,{d:.13,amp:.5});N(b,900,{g:220,k:.05,type:"lp",d:.09,amp:.9});T(b,196,{at:.02,a:.05,d:.42,amp:.2,am:.6,ar:7});drive(b,1.6)});
  d("warDrum",1.5,-18.5,{n:4,rev:2,pri:3,gap:.06},b=>{const f=rr(52,57);T(b,f*3.1,{g:f,k:.026,d:.26,amp:1.35});M(b,f*1.85,SKIN,{d:.17,amp:.65});N(b,900,{g:190,k:.02,type:"lp",d:.05,amp:.85});M(b,rr(690,760),WOOD,{d:.011,amp:.4});click(b,.3);T(b,f*1.02,{at:.09,a:.05,d:.24,amp:.22});drive(b,1.45)});
  d("sackWind",3.6,-22,{n:1,rev:2,pri:3,gap:1},b=>{/* the bag breathes in: a wind that climbs towards its mouth, cloth beating at the rim */
    W(b,{dur:3.45,f:[140,900,1700],pk:.86,q:1.1,wob:.12,wr:3.1});W(b,{dur:3.4,f:[70,210,420],pk:.88,q:.8,amp:1.1});T(b,64,{g:138,k:2.2,a:2.4,h:.7,d:.08,amp:.34,vib:.02,vr:5});let t=.25;while(t<3.2){const u=t/3.4;N(b,rr(420,760),{at:t,a:.006,d:rr(.018,.03),amp:(.2+.6*u)*rr(.6,1),q:.8});t+=rr(.8,1.2)*(.2-.12*u)}thump(b,58,.9,.1,3.36)});
  d("bullCharge",1.5,-19,{n:2,rev:1,pri:3,gap:.3},b=>{/* a snort, then hooves that close in */
    N(b,520,{a:.03,h:.05,d:.05,amp:.9,q:1.3,am:.6,ar:46});N(b,1500,{a:.02,h:.05,d:.05,amp:.35,q:1});let t=.2,i=0;while(t<1.38){const u=t/1.4,a=.45+.65*u;thump(b,rr(66,84),a*1.1,.055,t);M(b,rr(260,330),WOOD,{at:t,d:.014,amp:a*.5});N(b,rr(700,1000),{at:t,type:"lp",d:.022,amp:a*.6});t+=(++i&1?.055:.1)*(1.35-.45*u)}N(b,130,{at:.15,type:"lp",a:.5,h:.6,d:.06,amp:.8,am:.35,ar:13});drive(b,1.3)});
  d("hammerSpin",.75,-24,{n:3,rev:1,pri:2,gap:.1},b=>{const f=rr(.92,1.08);W(b,{dur:.56,f:[110*f,430*f,130*f],pk:.5,q:.9,amp:1.2});W(b,{at:.05,dur:.42,f:[600,1900*f,700],pk:.5,q:1.3,amp:.3});M(b,196*f,PLATE,{at:.02,a:.12,d:.2,amp:.16,jit:.01});T(b,72*f,{a:.16,h:.08,d:.09,amp:.5})});
  d("freezeOver",1.5,-23,{n:3,rev:2,pri:2,gap:.07},b=>{/* ice runs across water and locks */
    for(let i=0;i<22;i++){const u=i/22,t=.72*pow(u,.75);N(b,rr(2400,5200),{at:t,d:rr(.004,.012),amp:rr(.3,.9),q:1.6});M(b,rr(1500,2600)*(1+.5*u),GLASS,{at:t,d:rr(.012,.035),amp:rr(.1,.3)})}W(b,{dur:.74,f:[500,2600,5200],pk:.85,q:1,amp:.45});M(b,1320,GLASS,{at:.75,d:.26,amp:.5});M(b,1985,GLASS,{at:.755,d:.2,amp:.3});thump(b,120,.8,.05,.75);click(b,.8,.75)});
  /* sounds the module plays by itself from game events */
  d("hurt",.45,-22,{n:4,gap:.12,pri:3},b=>{thump(b,rr(80,92),1.1,.08);N(b,1300,{g:420,k:.03,type:"lp",d:.045,amp:.9});N(b,2400,{d:.01,amp:.6});M(b,rr(215,240),SKIN,{d:.05,amp:.4});drive(b,1.6)});
  d("hurtHeavy",.9,-17,{n:2,gap:.2,pri:4,rev:2},b=>{thump(b,48,1.4,.18);click(b,.7);N(b,2200,{g:260,k:.05,type:"lp",d:.1,amp:1.1});M(b,175,PLATE,{d:.16,amp:.35,jit:.03});drive(b,2)});
  d("dodge",.6,-26,{n:2,gap:.15,pri:2},b=>{W(b,{dur:.2,f:[1200,3400,1500],pk:.3,q:1});M(b,note(19),GLASS,{at:.03,d:.16,amp:.32});M(b,note(26),GLASS,{at:.07,d:.16,amp:.25})});
  d("interrupt",.8,-20.5,{n:2,gap:.12,pri:3},b=>{click(b,1.2);N(b,2500,{d:.018,amp:.9,q:.7});thump(b,110,.9,.06);M(b,690,PLATE,{d:.12,amp:.45,jit:.02});T(b,620,{at:.01,g:150,k:.07,d:.08,amp:.5,fm:1.4,fr:1.5});shards(b,7,.16,.16,.02)});
  d("freeze",.9,-23.5,{n:2,gap:.12,pri:2},b=>{click(b,.7);N(b,3300,{dust:260,d:.13,amp:.8,q:1.6});for(const f of[1240,1660,2210])M(b,f*rr(.99,1.01),GLASS,{at:rr(0,.05),d:.22,amp:.25});thump(b,120,.6,.05);N(b,6200,{type:"hp",a:.05,d:.1,amp:.14})});
  d("stunned",.6,-28,{n:2,gap:.15},b=>{M(b,470,SKIN,{d:.05,amp:.8});gong(b,note(17),{at:.02,d:.16,amp:.4,bend:.08,k:.06})});
  d("heart",.5,-27,{gap:.3,rev:0,pri:3},b=>{thump(b,46,1,.07);thump(b,41,.75,.08,.17);lpf(b,240)});
  d("heroDie",4.5,-15.5,{rev:3,pri:5,gap:1},b=>{thump(b,40,1.4,.35);N(b,1500,{g:150,k:.1,type:"lp",d:.25,amp:.7});gong(b,hz(33),{at:.1,d:1.7,amp:1,bend:-.08,k:.6});[62,60,57,55,50].forEach((m,i)=>pluck(b,hz(m),{at:.35+i*.3,amp:.32-.03*i,len:1.8}));W(b,{at:.2,dur:1.8,f:[1400,600,120],pk:.15,q:.8,amp:.35});drive(b,1.4)});
  d("bossDie",5,-13.5,{rev:3,pri:5,gap:1},b=>{for(const[t,q]of[[0,1],[.32,.7],[.7,1.2]]){thump(b,38,1.3*q,.3,t);N(b,2400,{at:t,g:120,k:.12,type:"lp",d:.24,amp:.9*q})}gong(b,hz(38),{at:.7,d:1.6,amp:1,bend:-.07,k:.5});hiss(b,.4,.5,.7);W(b,{at:.7,dur:2.2,f:[1800,700,110],pk:.12,q:.8,amp:.5});N(b,1700,{at:.75,dust:150,a:.05,d:.6,amp:.5,q:1.2});drive(b,1.9)});
  d("gourdFull",2,-22,{rev:3,pri:4,gap:2,tuned:1},b=>{/* a full gourd: hollow pops that climb, then a blown fifth */
    for(let i=0;i<5;i++){const f=170*pow(1.17,i);T(b,f,{at:i*.075,g:f*1.7,k:.03,a:.003,d:.045,amp:.6});M(b,f*2.7,WOOD,{at:i*.075,d:.02,amp:.35})}blow(b,note(7),{at:.4,dur:.28,amp:.36,from:.9});blow(b,note(12),{at:.62,dur:1,amp:.42,from:.93});thump(b,72,.8,.14,.62);PEN.slice(3,9).forEach((s,i)=>pluck(b,note(s),{at:.62+i*.04,amp:.22,len:1.1}))});
  d("wave",1.2,-24.5,{n:3,rev:3,pri:2,gap:.6},(b,i)=>{if(i===1)for(let k=0;k<3;k++)M(b,rr(690,760),WOOD,{at:.42+k*.07,d:.012,amp:.35+.1*k});if(i===2)gong(b,note(-5),{at:.21,d:.3,amp:.3,bend:.04,k:.05});thump(b,66,1,.13);M(b,150,SKIN,{d:.07,amp:.5});thump(b,60,1.3,.18,.21);M(b,138,SKIN,{at:.21,d:.09,amp:.6});N(b,500,{at:.21,d:.04,amp:.5,type:"lp"})});
  d("ward",.8,-28,{n:2,gap:.25,rev:2},b=>{M(b,note(0),PLATE,{d:.13,amp:.3,a:.012});M(b,note(7),GLASS,{at:.02,d:.24,amp:.4,a:.02});W(b,{dur:.25,f:[400,1200,700],amp:.4})});
  d("summon",.9,-27,{gap:.25,rev:2},b=>{W(b,{dur:.5,f:[240,1100,500],pk:.75,amp:.7});M(b,note(0),STONE,{at:.36,d:.24,amp:.4});M(b,300,SKIN,{at:.36,d:.05,amp:.5});thump(b,95,.7,.07,.36)});
  d("step0",.2,-43,{n:4,gap:.16,rev:0,pri:0},b=>{N(b,900,{g:500,type:"lp",a:.004,d:.022,amp:.8});bubbles(b,2,.06,.25,.01,500,900)});
  d("step1",.2,-43,{n:4,gap:.16,rev:0,pri:0},b=>{N(b,2600,{dust:420,a:.004,d:.03,amp:.9,q:.8});thump(b,110,.3,.02)});
  d("step2",.2,-43,{n:4,gap:.16,rev:0,pri:0},b=>{N(b,3400,{a:.004,d:.018,amp:.5,q:.8});N(b,1800,{at:.02,dust:260,d:.02,amp:.5});thump(b,130,.3,.018)});
  d("step3",.22,-43,{n:4,gap:.16,rev:0,pri:0},b=>{N(b,2100,{g:900,k:.012,a:.003,d:.014,amp:.7,q:.8});thump(b,150,.28,.016);N(b,4300,{at:.018,a:.006,d:.022,amp:.35,q:.9});bubbles(b,1,.03,.2,.03,900,1500)});
  d("step4",.24,-43.5,{n:4,gap:.16,rev:0,pri:0},b=>{N(b,420,{g:240,k:.03,type:"lp",a:.006,d:.03,amp:.9});W(b,{at:.02,dur:.13,f:[2400,3900,2600],pk:.4,q:1.1,amp:.3});thump(b,96,.3,.02)});
  d("step5",.24,-43,{n:4,gap:.16,rev:0,pri:0},b=>{N(b,2300,{dust:620,a:.003,d:.034,amp:.9,q:.9});thump(b,124,.3,.018);M(b,rr(900,1300),WOOD,{at:rr(.01,.03),d:.007,amp:.3})});
  /* ---- signals of growth and of the class: one step of a held spell, one point, all points, a level, a finishing blow ---- */
  d("rank",.8,-26,{n:2,gap:.05,rev:1,pri:3,tuned:1},b=>{M(b,note(12),STONE,{d:.2,amp:.7,a:.002});pluck(b,note(12),{amp:.45,len:.6,bright:.7});pluck(b,note(19),{at:.035,amp:.26,len:.5});W(b,{dur:.3,f:[500,1800,3400],pk:.8,q:1,amp:.35});M(b,150,SKIN,{d:.04,amp:.35})});
  d("pip",.13,-38,{n:3,gap:.045,rev:0,pri:0,tuned:1},b=>{M(b,note(24)*rr(.998,1.002),STONE,{d:.026,amp:.8});M(b,note(12),WOOD,{d:.01,amp:.5})});
  d("pipFull",.5,-31.5,{n:2,gap:.3,rev:1,pri:1,tuned:1},b=>{M(b,note(24),STONE,{d:.09,amp:.7});M(b,note(31),STONE,{at:.055,d:.13,amp:.6});pluck(b,note(12),{at:.055,amp:.35,len:.45})});
  d("grown",.78,-23,{rev:2,pri:3,gap:.5,tuned:1},b=>{for(const s of[-12,0,4,7])T(b,note(s),{a:.07,h:.16,d:.11,amp:s?.24:.34,vib:.003,vr:5});pluck(b,note(0),{amp:.4,len:.7});pluck(b,note(7),{at:.07,amp:.42,len:.7});pluck(b,note(12),{at:.15,amp:.5,len:.7});thump(b,62,.6,.1);M(b,note(12),STONE,{at:.15,d:.16,amp:.2,a:.003})});
  d("clap",.5,-24,{n:3,gap:.06,rev:1,pri:2},b=>{for(const[t,a]of[[0,.6],[.012,1]]){N(b,rr(1250,1600),{at:t,d:.014,amp:a,q:.7});M(b,rr(820,960),WOOD,{at:t,d:.01,amp:a*.5});click(b,.5*a,t)}thump(b,rr(112,130),.9,.05,.012);N(b,900,{at:.02,g:500,k:.04,d:.05,amp:.3,q:.8});drive(b,1.3)});
  /* the hall drum a visitor may strike: the blow and the skin that goes on speaking */
  d("drum",1.7,-19.5,{n:2,gap:.12,rev:2,pri:3},b=>{const f=rr(70,74);T(b,f*3.2,{g:f,k:.024,d:.3,amp:1.3});M(b,f*1.7,SKIN,{d:.24,amp:.6});N(b,1100,{g:220,k:.02,type:"lp",d:.04,amp:.8});M(b,rr(780,850),WOOD,{d:.012,amp:.45});click(b,.35);T(b,f*1.01,{at:.12,a:.06,d:.26,amp:.3,am:.5,ar:9});drive(b,1.4)});
  /* a jar bursts: fired clay, thick and thin pieces */
  const CLAY=[[1,1,1],[1.83,.7,.65],[2.77,.5,.45],[4.12,.3,.3]];
  d("propBreak",.65,-25,{n:4,gap:.04,rev:1,pri:2},b=>{click(b,.9);N(b,2000,{g:480,k:.02,type:"lp",d:.03,amp:1});thump(b,rr(125,150),.7,.045);M(b,rr(420,520),CLAY,{d:.03,amp:.8,jit:.03});for(let i=0;i<13;i++)M(b,rr(620,2100),CLAY,{at:.012+pow(R(),1.7)*.3,d:rr(.008,.026),amp:rr(.12,.5),jit:.04});N(b,1600,{at:.05,dust:160,a:.02,d:.07,amp:.4,q:1.2})});
  /* the finishing blow: deep, dry, nothing rings after it */
  d("execute",.7,-16.5,{n:2,gap:.15,rev:0,pri:5},b=>{click(b,1.3);const w=rr(860,940);M(b,w,WOOD,{d:.012,amp:.9});M(b,w*1.22,WOOD,{at:.004,d:.01,amp:.55});T(b,240,{g:60,k:.022,d:.11,amp:1});thump(b,40,1.7,.14);M(b,82,SKIN,{d:.08,amp:.6});N(b,2600,{g:140,k:.03,type:"lp",d:.055,amp:1.1});N(b,3600,{d:.012,amp:.7,q:.8});drive(b,1.9)});
  /* the bronze rooster of the palace. It is never the right hour */
  d("rooster",1.9,-20.5,{n:2,rev:2,pri:3,gap:.5},b=>{const u=rr(.95,1.06);
    for(const[t,f,g,k,h,a]of[[0,470,560,.05,.07,.7],[.17,560,600,.04,.05,.8],[.3,600,520,.05,.04,.75],[.42,610,770,.09,.3,1]])T(b,f*u,{at:t,type:1,g:g*u,k,a:.012,h,d:.045,amp:a,am:.35,ar:71,vib:.012,vr:17});T(b,770*u,{at:.79,type:1,g:360*u,k:.2,a:.02,h:.12,d:.08,amp:.8,am:.45,ar:58});
    const c=b.slice(),F1=filt("bp",2.6),F2=filt("bp",4);for(let i=0;i<b.length;i++){if(!(i&31)){const m=min(1,max(0,(i/S-.4)/.3));F1.set(950+420*m);F2.set(2300+500*m)}b[i]=c[i]*.12+F1.run(c[i])*.6+F2.run(c[i])*.34}M(b,392,PLATE,{d:.34,amp:.3,jit:.01});M(b,784,STONE,{at:.42,d:.4,amp:.22,a:.01});N(b,1800,{a:.02,h:.8,d:.1,amp:.05,q:1})});
  /* ---- recorded raw material: mono, 44100, peak 1. r rate at the start, g the rate it glides to with time constant k, from: seconds cut off in front, a attack,
     h hold and d decay (0: as recorded), lp hp bp: corner in Hz with q, am ar: beating, rev backwards. A piece that is not there speaks through its strongest partials ---- */
  const SMP={},MODE={},sv=(y,f,q)=>{f=min(f,S*.45);const g=tan(PI*f/S),k=1/q,a1=1/(1+g*(g+k)),a2=g*a1,a3=g*a2;let c1=0,c2=0;return x=>{const v3=x-c2,v1=a1*c1+a2*v3,v2=c2+a2*c1+a3*v3;c1=2*v1-c1;c2=2*v2-c2;return y===0?v2:y===1?v1*k:x-k*v1-v2}};
  function P(b,n,o={}){
    const{at=0,amp=1,r=1,g=r,k=.12,from=0,a=0,h=0,d=0,len=99,lp=0,hp=0,bp=0,q=.75,am=0,ar=20,rev=0}=o,s=SMP[n],i0=floor(at*S*TQ);
    if(!s){const m=MODE[n]||[900,1,.1,1700,.4,.05];for(let i=0;i<m.length;i+=3){const f=m[i]*(r+g)/2;if((lp&&f>lp*1.6)||(hp&&f<hp*.6))continue;M(b,f,[[1,1,1]],{at,amp:amp*m[i+1]*.45,d:min(d||9,m[i+2]*.5/r,len/3),a})}N(b,min(8000,m[0]*2*r),{at,a:max(.0005,a),d:.006,amp:amp*.4,q:.7});return}
    const F=[];if(lp)F.push(sv(0,lp,q));if(hp)F.push(sv(2,hp,q));if(bp)F.push(sv(1,bp,q));let p=from*44100,N0=s.length-3;const n1=min(b.length,i0+floor(len*S)),fl=(len<9?min(.09,max(.004,len*.35)):.004)*S;
    for(let i=i0;i<n1&&p<N0;i++){const t=(i-i0)/S,j=floor(p),u=p-j,w=rev?N0-j:j,e=rev?-1:1,x0=s[w-e]||0,x1=s[w]||0,x2=s[w+e]||0,x3=s[w+2*e]||0;let x=x1+.5*u*(x2-x0+u*(2*x0-5*x1+4*x2-x3+u*(3*(x1-x2)+x3-x0)));for(let c=0;c<F.length;c++)x=F[c](x);
      if(am)x*=1-am*(.5+.5*sin(TAU*ar*t));b[i]+=x*amp*(t<a?t/a:1)*(d&&t>h?exp(-(t-h)/d):1)*min(1,(n1-i)/fl);p+=(g===r?r:g+(r-g)*exp(-t/k))*44100/S}
  }
  /* school signature: k scales the ring, q the strength */
  const SIG={
    steel(b,k,q){M(b,rr(1400,1900),PLATE,{d:.036*k,amp:.42*q,jit:.05});N(b,3200,{d:.012,amp:.5*q})},
    ember(b,k,q){N(b,700,{g:1900,k:.02,type:"lp",a:.003,d:.04*k,amp:.7*q});N(b,2600,{dust:220,d:.05*k,amp:.5*q,q:1.4})},
    rime(b,k,q){N(b,2600,{g:700,k:.03*k,type:"lp",a:.003,d:.04*k,amp:.7*q});bubbles(b,2+k,.03*k,.4*q,.008,480,950);M(b,rr(1500,1750),STONE,{d:.05*k,amp:.16*q})},
    glass(b,k,q){M(b,rr(1650,2050),STONE,{d:.09*k,amp:.5*q});M(b,rr(3000,3500),GLASS,{d:.03*k,amp:.2*q});N(b,3600,{d:.008,amp:.4*q})},
    radiant(b,k,q){M(b,rr(1180,1260),STONE,{d:.1*k,amp:.4*q});links(b,2+floor(k),.03*k,.16*q,.004,3200,5200);N(b,2400,{d:.02*k,amp:.35*q})},
    hollow(b,k,q){T(b,240,{g:92,k:.03*k,fm:2,fr:1.41,d:.05*k,amp:.7*q});N(b,1100,{d:.03*k,amp:.4*q,q:2})},
    venom(b,k,q){bubbles(b,3,.03*k,.6*q,0,320,560);N(b,800,{d:.03*k,amp:.6*q,q:1.6})},
    verdant(b,k,q){M(b,rr(480,620),WOOD,{d:.028*k,amp:.7*q});N(b,3600,{dust:500,a:.003,d:.03*k,amp:.4*q})},
    spirit(b,k,q){T(b,rr(480,540),{g:700,k:.05,a:.003,d:.05*k,amp:.42*q});M(b,rr(900,1100),WOOD,{d:.02*k,amp:.45*q})},
    gale(b,k,q){W(b,{dur:.1*k,f:[900,2300,1100],pk:.25,amp:.8*q});N(b,1500,{d:.014,amp:.4*q})}
  };
  for(const s in SIG){
    /* light: a dry tick of the school on a little wood, no body, five takes with their own balance */
    d("imp_"+s,.2,-28.2,{n:5,gap:.045,rev:0,pri:1},(b,i)=>{SIG[s](b,rr(.55,.75)*[1,.8,1.7,.7,1.1][i],rr(.8,1)*[1,.9,1.1,1.2,.6][i]);thump(b,rr(150,185)*[1,1.15,.7,1.3,.85][i],rr(.5,.65),rr(.016,.022)*(i===2?1.7:1));if(i!==3)M(b,rr(520,640)*[1,1.25,.75,1,1.7][i],WOOD,{d:.009,amp:.35});click(b,rr(.3,.5));if(i===1){click(b,.5,.026);M(b,rr(700,820),WOOD,{at:.026,d:.009,amp:.4})}if(i===4)M(b,rr(210,250),SKIN,{d:.024,amp:.7})});
    /* light finisher: skin and wood under the school */
    d("impS_"+s,.5,-25.2,{n:3,gap:.05,rev:0,pri:2},(b,i)=>{SIG[s](b,[1.4,2,1][i],1);if(i===1)thump(b,120,.7,.05,.045);if(i===2)M(b,rr(640,760),WOOD,{at:.03,d:.014,amp:.6});thump(b,rr(96,108),1.05,.06);M(b,rr(180,205),SKIN,{d:.045,amp:.45});N(b,2300,{g:520,k:.018,type:"lp",d:.024,amp:.7});click(b,.5);drive(b,1.25)});
    /* heavy: a low thud first, then the body */
    d("imp3_"+s,.8,-22,{n:3,gap:.06,rev:1,pri:3},(b,i)=>{SIG[s](b,[1.8,1.2,2.6][i],.7);if(i===1){thump(b,72,.9,.1,.07);N(b,1300,{at:.07,d:.02,amp:.5})}if(i===2)N(b,1300,{at:.04,dust:260,a:.015,d:.12,amp:.7,q:1.1});T(b,170,{g:84,k:.018,d:.09,amp:.8});thump(b,rr(56,62)*[1,.84,1.3][i],1.5,[.15,.13,.09][i]);M(b,rr(112,122),SKIN,{d:.1,amp:.6});N(b,2800,{g:260,k:.035,type:"lp",d:.06,amp:.95});M(b,rr(620,700),WOOD,{d:.012,amp:.4});click(b,.7);drive(b,1.6)});
    /* critical: a wooden crack, a big drum and a thin gong that climbs, shared by all schools */
    d("crit_"+s,1.1,-17.9,{n:4,gap:.07,rev:2,pri:4},(b,i)=>{/* wood and gong, a drum that strikes twice, a bright bell, both cymbals */click(b,1.2);const w=rr(1120,1280)*[1,.76,1.3,.9][i],fl=[1,.84,1.3,1][i];if(i===1){thump(b,58,1.2,.13,.075);M(b,96,SKIN,{at:.075,d:.09,amp:.5})}if(i===2){M(b,1170,STONE,{d:.34,amp:.7});M(b,w*1.3,WOOD,{at:.04,d:.014,amp:.8})}if(i===3)cymb(b,rr(560,620),{d:.2,amp:.9});M(b,w,WOOD,{d:.013,amp:.95});M(b,w*1.18,WOOD,{at:.009,d:.012,amp:.6});N(b,4600,{g:900,k:.02,type:"lp",d:.03,amp:.95});
      thump(b,rr(50,54)*fl,1.55,[.15,.15,.09,.13][i]);M(b,rr(98,106)*fl,SKIN,{d:.11,amp:.6});SIG[s](b,[2.6,1.8,2.6,1.4][i],.7);gong(b,rr(700,735)*[1,.62,1.25,1][i],{at:.003,d:[.3,.4,.3,.12][i],amp:[.42,.5,.4,.2][i],bend:[.085,-.05,.1,.05][i],k:.045});hiss(b,[.2,.1,.12,.4][i],[.11,.08,.07,.2][i],.002);drive(b,1.7)});
  }

  /* ---- small parts of many sounds ---- */
  const knocks=(b,n,f0,f1,span,amp,at=0,d=.013,pw=1)=>{for(let i=0;i<n;i++){const u=n>1?i/(n-1):0;M(b,f0*pow(f1/f0,u)*rr(.97,1.03),WOOD,{at:at+span*pow(u,pw),d,amp:amp*rr(.6,1)})}};
  let TH=1;const thud=(b,f,amp,d,at=0)=>{amp*=TH;thump(b,f,amp,d,at);N(b,f*20,{at,g:f*4,k:.02,type:"lp",d:d*.4,amp:amp*.6})};
  const crackle=(b,amp,d,at=0,f=3400,n=700)=>N(b,f,{at,dust:n,a:.002,d,amp,q:1});
  /* a throat: buzzing cords through two moving vowels */
  const throat=(b,f,g,dur,v,amp,o={})=>{const{at=0,am=.6,ar=30,air=.25}=o,i0=floor(at*S*TQ),n=max(0,min(b.length-i0,ceil(dur*1.9*S)+400)),t=new Float32Array(n);T(t,f,{type:1,g,k:dur*.5,a:dur*.15,h:dur*.55,d:dur*.12,am,ar,vib:.02,vr:7});N(t,f*9,{a:dur*.15,h:dur*.5,d:dur*.12,amp:air,q:.8,am:am*.7,ar});const F1=filt("bp",3),F2=filt("bp",4);for(let i=0;i<n;i++){if(!(i&31)){const u=min(1,i/S/dur);F1.set(v[0]+(v[1]-v[0])*u);F2.set(v[2]+(v[3]-v[2])*u)}b[i0+i]+=(F1.run(t[i])*.6+F2.run(t[i])*.35+t[i]*.08)*amp*min(1,(n-i)/300)}};
  /* ---- what a foe is made of: mh_ a blow on it, md_ its end ---- */
  const FEATHER=(b,n,span,amp,at=0)=>{for(let k=0;k<n;k++)W(b,{at:at+k/n*span+rr(0,.02),dur:rr(.05,.09),f:[1100,rr(1900,2800),900],pk:.4,q:.9,amp:amp*rr(.5,1)})};
  const MAT={
    shell:[(b,i)=>{M(b,[720,860,640][i],CLAY,{d:.03,amp:1});N(b,2600,{d:.01,amp:.6});if(i===1)M(b,1240,CLAY,{at:.02,d:.02,amp:.5})},(b,i)=>{click(b,1);for(let k=0;k<9;k++)M(b,rr(560,1700),CLAY,{at:pow(R(),1.8)*.26,d:rr(.012,.035),amp:rr(.3,.8)});bubbles(b,5,.3,.35,.05,320,800);thud(b,86,.9,.09);if(i)creak(b,{at:.03,dur:.14,r0:90,r1:40,f:760,amp:.6})}],
    scale:[(b,i)=>{N(b,2100,{g:600,k:.03,type:"lp",a:.002,d:.035,amp:1});bubbles(b,2+i,.05,.5,0,420,900)},(b,i)=>{N(b,2600,{g:420,k:.08,type:"lp",a:.005,d:.12,amp:1});bubbles(b,10+4*i,.45,.4,.05,320,950);thud(b,92,.9,.08);for(let k=0;k<3+i;k++)N(b,1500,{at:.12+k*.09,g:500,k:.02,type:"lp",d:.02,amp:.5})}],
    feather:[(b,i)=>{FEATHER(b,2+i,.06,1);thump(b,170,.4,.025)},(b,i)=>{FEATHER(b,9,.42,1);thud(b,104,.8,.07);T(b,[980,1240][i],{at:.02,type:1,g:[560,640][i],k:.1,a:.01,h:.06,d:.06,amp:.22,am:.7,ar:58})}],
    clay:[(b,i)=>{M(b,[430,520,380][i],CLAY,{d:.04,amp:1});N(b,1500,{d:.012,amp:.6});if(i===2)crackle(b,.5,.04,.01,1700,300)},(b,i)=>{click(b,1);N(b,1700,{g:340,k:.03,type:"lp",d:.05,amp:1});thud(b,72,1.1,.12);for(let k=0;k<16;k++)M(b,rr(300,1300),CLAY,{at:.01+pow(R(),1.5)*[.34,.5][i],d:rr(.012,.04),amp:rr(.2,.7),jit:.04})}],
    silk:[(b,i)=>{W(b,{dur:.12,f:[1400,[3400,2700,4000][i],1700],pk:.3,q:.8});N(b,3000,{dust:700,d:.02,amp:.4})},(b,i)=>{for(let k=0;k<(i?14:9);k++)N(b,rr(1800,3600),{at:k*.02,d:.01,amp:rr(.4,.9),q:.9});W(b,{at:.05,dur:.6,f:[2600,1300,400],pk:.15,q:.8});T(b,[680,540][i],{at:.02,g:300,k:.2,a:.03,h:.05,d:.1,amp:.22,vib:.03,vr:8});thump(b,120,.5,.06,.02)}],
    bronze:[(b,i)=>{M(b,[620,740,540][i],PLATE,{d:[.06,.03,.09][i],amp:.7,jit:.02});click(b,.4)},(b,i)=>{click(b,.9);M(b,[262,220][i],PLATE,{d:.24,amp:.9,jit:.02,beat:.012});thud(b,66,1,.12);[.17,.29,.38,.44].forEach((t,k)=>M(b,rr(430,560),PLATE,{at:t,d:.05,amp:.5-.1*k,jit:.03}))}],
    paper:[(b,i)=>{W(b,{dur:.09,f:[1900,[3600,4400,3000][i],2100],pk:.25,q:.8});M(b,[900,1100,760][i],WOOD,{d:.007,amp:.45});if(i===1)N(b,2900,{at:.03,d:.012,amp:.6})},(b,i)=>{for(let k=0;k<(i?5:8);k++)W(b,{at:k*.04,dur:rr(.06,.1),f:[1700,rr(3000,5200),1500],pk:.3,q:.9,amp:rr(.5,1)});knocks(b,i?7:3,1300,620,i?.3:.12,.6,.02,.012);thump(b,120,.7,.06)}],
    stone:[(b,i)=>{M(b,[1060,880,1240][i],[[1,1,.6],[1.62,.6,.5],[2.4,.4,.3]],{d:.022,amp:1});N(b,2300,{d:.012,amp:.7});crackle(b,.5,.04,.01,1500,260)},(b,i)=>{click(b,1.1);thud(b,56,1.4,.17);N(b,2200,{g:240,k:.05,type:"lp",d:.09,amp:1});for(let k=0;k<11;k++){const t=.04+pow(R(),1.3)*.5;thump(b,rr(120,240),rr(.2,.5),.03,t);N(b,rr(700,1500),{at:t,d:.015,amp:rr(.3,.7)})}if(i)crackle(b,.8,.2,.1,1500,240)}],
    fur:[(b,i)=>{thump(b,[130,112,150][i],1,.035);N(b,600,{type:"lp",d:.025,amp:.8});if(i===2)N(b,1500,{a:.004,d:.03,amp:.3,am:.8,ar:44})},(b,i)=>{thud(b,84,1,.1);throat(b,[230,170][i],[110,210][i],.26,[620,380,1300,900],1.3,{at:.01,am:.55,ar:[38,31][i],air:.5});W(b,{at:.1,dur:.35,f:[700,360,160],pk:.2,amp:.4});thump(b,110,.6,.05,.28)}],
    wood:[(b,i)=>{M(b,[460,540,390][i],WOOD,{d:.026,amp:1});if(i)M(b,[0,1180,1420][i],WOOD,{at:.01,d:.01,amp:.4});click(b,.3)},(b,i)=>{creak(b,{dur:.08,r0:70,r1:200,f:380,amp:.7});click(b,1,.05);M(b,[210,180][i],WOOD,{at:.05,d:.06,amp:1});N(b,1700,{at:.05,g:400,k:.02,type:"lp",d:.04,amp:.8});knocks(b,[7,4][i],720,380,[.38,.3][i],.6,.09,.018,1.4);thump(b,74,.9,.1,.05)}],
    bone:[(b,i)=>{const f=[1180,980,1420][i];M(b,f,WOOD,{d:.014,amp:1});M(b,f*1.28,WOOD,{at:[.02,.032,.012][i],d:.011,amp:.7})},(b,i)=>{click(b,1);knocks(b,i?16:11,1500,620,i?.62:.42,.8,.01,.014,1.4);thud(b,88,.7,.07);crackle(b,.4,.12,.05,2400,260)}],
    flame:[(b,i)=>{N(b,600,{g:1700,k:.02,type:"lp",a:.003,d:.04,amp:1});crackle(b,.5,.03,0,2600,300)},(b,i)=>{N(b,2400,{g:300,k:.12,type:"lp",a:.01,d:.16,amp:1});crackle(b,.9,.2,.02,2700,260);T(b,[700,900][i],{g:240,k:.1,a:.01,d:.1,amp:.2,vib:.04,vr:13})}]
  };
  /* the end of a small foe is short: what it is made of gives way, the body meets the ground about when it does in the picture, and dust goes up */
  const FELL=.16,fallen=(b,i)=>{const t=FELL+.012*i,f=[70,63][i];T(b,f*2.4,{at:t,g:f,k:.016,a:.002,h:.015,d:.05,amp:1.25});M(b,f*1.8,SKIN,{at:t,d:.035,amp:.5});N(b,1000,{at:t,g:260,k:.025,type:"lp",a:.002,d:.035,amp:.8});
    N(b,520,{at:t+.01,g:1100,k:.14,a:.03,d:.085,amp:.3,q:.6});N(b,900,{at:t+.035,dust:95,a:.01,d:.075,amp:.4,q:.9})};
  for(const m in MAT){d("mh_"+m,.22,-29.5,{n:3,gap:.05,rev:0,pri:1,soft:1},MAT[m][0]);
    d("md_"+m,.66,-25.5,{n:2,gap:0,rev:1,pri:2,soft:1,steady:1},(b,i)=>{const c=buf(.66);MAT[m][1](c,i);const k=.75/peak(c);for(let j=0;j<c.length;j++){const t=j/S;b[j]=c[j]*k*(t<.12?1:exp(-(t-.12)/.09))}fallen(b,i)})}
  /* ---- Flat-Top Mountain: the call out of the gourd, the pull, the cork ---- */
  /* a wordless call of two syllables from inside something hollow. It must be known at once: nothing else in the game speaks like this */
  d("gourdCall",1.5,-17.5,{n:2,rev:3,pri:5,gap:.8,lead:1},(b,i)=>{const u=i?1.09:1;M(b,212,WOOD,{d:.06,amp:.5});
    throat(b,185*u,232*u,.4,[330,470,700,900],1.5,{at:.03,am:.1,ar:7,air:.35});throat(b,277*u,150*u,.66,[620,300,1100,640],1.7,{at:.5,am:.18,ar:6,air:.4});
    const c=b.slice(),A=filt("bp",9),B=filt("bp",7);A.set(310);B.set(655);for(let k=0;k<b.length;k++)b[k]=c[k]*.7+A.run(c[k])*.5+B.run(c[k])*.22;T(b,92,{a:.3,h:.5,d:.15,amp:.3,am:.3,ar:6})});
  d("gourdSuck",.85,-18.5,{n:2,rev:1,pri:4,gap:.3,lead:1},(b,i)=>{const e=.66;W(b,{dur:e+.02,f:[140,700,[2600,2100][i]],pk:.93,q:1,amp:1.2});N(b,70,{g:420,k:.45,type:"lp",a:e-.06,h:.05,d:.012,amp:1.1});T(b,44,{g:150,k:.5,a:e-.06,h:.05,d:.015,amp:.9,vib:.05,vr:13});bubbles(b,6,.5,.25,.1,240,520);T(b,190,{at:e,g:70,k:.012,d:.03,amp:.8});M(b,205,WOOD,{at:e,d:.035,amp:.6})});
  d("gourdPop",.7,-18.5,{n:3,rev:1,pri:4,gap:.1,lead:1},(b,i)=>{const f=[330,380,290][i];T(b,f,{g:f*3.1,k:.014,a:.001,d:.028,amp:1.3});M(b,f*1.5,WOOD,{d:.02,amp:.8});click(b,.8);N(b,1500,{at:.012,g:420,k:.05,type:"lp",a:.004,d:.07,amp:.8});bubbles(b,5+i*2,.22,.35,.04,380,900);W(b,{at:.02,dur:.3,f:[600,1900,500],pk:.2,amp:.5})});
  d("step6",.24,-43,{n:4,gap:.16,rev:0,pri:0},b=>{N(b,3800,{dust:700,a:.003,d:.03,amp:.8,q:.9});N(b,1500,{at:.012,d:.012,amp:.4});thump(b,138,.3,.018)});
  /* ---- the three further skills of every hero. Control has no drum in it: a foe that stops is a held breath, not a blow ---- */
  d("ctlHold",1.3,-23,{n:2,rev:2,pri:3,gap:.12,tuned:1,lead:1},(b,i)=>{/* two notes slide into one and stand still */
    for(const s of[-3,3])T(b,note(12+[7,4][i]+s),{g:note(12+[7,4][i]),k:.035,a:.004,h:.36,d:.1,amp:.4,am:.6,ar:12});T(b,note([7,4][i]),{a:.03,h:.3,d:.12,amp:.22});M(b,520,[[1,1,1],[2.08,.28,.45]],{at:.11,d:.04,amp:.5});M(b,note(24+[7,4][i]),STONE,{at:.11,d:.28,amp:.25});N(b,5200,{a:.09,d:.02,amp:.12})});
  d("ctlSleep",2.1,-26,{n:2,rev:3,pri:3,gap:.2,tuned:1,lead:1},(b,i)=>{/* a cradle: three notes down, one long breath in and out */
    [[16,12,9,7],[19,16,12,7]][i].forEach((s,k)=>{M(b,note(s+12),STONE,{at:k*.2,d:.4,amp:.34-.04*k,a:.012});T(b,note(s),{at:k*.2,a:.05,d:.22,amp:.3,vib:.004,vr:3.6})});W(b,{at:.05,dur:.75,f:[320,620,400],pk:.6,q:.8,amp:.2});W(b,{at:.85,dur:1,f:[520,360,200],pk:.3,q:.8,amp:.24})});
  d("ctlFear",1.2,-23.5,{n:2,rev:2,pri:3,gap:.15,lead:1},(b,i)=>{/* a shiver, then small feet that run away */
    for(const f of[311,440,466])T(b,f*[1,.89][i],{g:f*1.32*[1,.89][i],k:.35,a:.02,h:.28,d:.09,amp:.3,am:.85,ar:[15,19][i]});N(b,1700,{a:.06,h:.2,d:.1,amp:.4,q:3,am:.8,ar:17});let t=.3;for(let k=0;k<9;k++){thump(b,rr(170,230),.42*(1-k*.09),.016,t);N(b,1100,{at:t,d:.008,amp:.3*(1-k*.09)});t+=.085-.005*k}});
  d("ctlCharm",1.9,-25,{n:2,rev:3,pri:3,gap:.15,tuned:1,lead:1},(b,i)=>{/* a flute that leans over somebody's shoulder */
    T(b,note(9),{g:note([21,19][i]),k:.22,a:.16,h:.6,d:.26,amp:.5,vib:.02,vr:5.4});T(b,note(24),{g:note([33,31][i]),k:.16,a:.08,h:.4,d:.16,amp:.12,vib:.018,vr:5.4});N(b,2300,{a:.06,h:.4,d:.12,amp:.1,q:1.6});[12,16,19,24,28].forEach((s,k)=>pluck(b,note(s),{at:.5+k*.075,amp:.4,len:1.1,bright:.55}))});
  d("ctlFreeze",1.3,-23,{n:2,rev:2,pri:3,gap:.12,tuned:1,lead:1},(b,i)=>{/* frost runs up and closes with one glassy chord */
    for(let k=0;k<14;k++){const t=.2*pow(k/14,.7);N(b,rr(3000,6000),{at:t,d:rr(.003,.008),amp:rr(.3,.7),q:1.6})}W(b,{dur:.22,f:[900,3600,6000],pk:.85,q:1,amp:.4});for(const s of[[12,19,26],[12,16,24]][i])M(b,note(s+12),GLASS,{at:.2,d:.3,amp:.4,a:.002});M(b,rr(1500,1700),STONE,{at:.2,d:.05,amp:.4});N(b,6200,{at:.21,type:"hp",a:.02,d:.14,amp:.14})});
  d("selfGuard",1.5,-22.5,{n:2,rev:2,pri:3,gap:.2,tuned:1,lead:1},(b,i)=>{/* bronze closes around him and hums */
    gong(b,note([-12,-7][i]),{a:.05,d:.7,amp:.7,bend:.02,k:.1});for(const s of[0,7])T(b,note(s),{a:.12,h:.25,d:.2,amp:.26,vib:.004,vr:4.4});M(b,note(12),PLATE,{at:.09,d:.16,amp:.2});thump(b,72,.7,.12,.09);links(b,6,.12,.14,.04,2600,4200)});
  d("selfRush",1.1,-22.5,{n:2,rev:2,pri:3,gap:.2,tuned:1,lead:1},(b,i)=>{/* the blood runs quicker: two heartbeats, a run upwards, wind at the ears */
    thump(b,66,.4,.05);thump(b,72,.5,.06,.13);[0,4,7,9,12,16,19].forEach((s,k)=>pluck(b,note(s+[0,5][i]),{at:.13+k*.034,amp:.26+.04*k,len:.7,bright:.8}));W(b,{at:.05,dur:.6,f:[400,2600,4600],pk:.62,q:.9,amp:.5})});
  d("foeWeak",1.1,-24,{n:3,rev:1,pri:3,gap:.12,lead:1},(b,i)=>{/* the arm drops, the breath goes out */
    const f=[330,390,290][i];T(b,f,{g:f*.42,k:.28,a:.01,h:.2,d:.16,amp:.55,fm:.7,fr:1.5,fd:.4,vib:.03,vr:6});W(b,{dur:.75,f:[1300,520,180],pk:.14,q:.8,amp:.7});creak(b,{at:.05,dur:.3,r0:60,r1:16,f:300,amp:.4});thump(b,104,.45,.06,.42)});
  d("foeSlow",1.4,-24.5,{n:2,rev:1,pri:3,gap:.12,lead:1},(b,i)=>{/* a clockwork that runs into honey */
    let t=0,g=.05;for(let k=0;k<8;k++){M(b,[760,660][i]*pow(.93,k),WOOD,{at:t,d:.018+.004*k,amp:.8-.07*k});t+=g;g*=1.27}T(b,220,{g:82,k:.45,a:.03,h:.5,d:.18,amp:.42,vib:.02,vr:3});bubbles(b,5,.9,.25,.1,150,300)});
  /* ---- the build page: a brush sets a point (step 0 to 8 climbs the scale), and the last point of a path ---- */
  d("buildPoint",.9,-28,{n:3,gap:.05,rev:1,pri:3,tuned:1,ui:1},(b,i)=>{N(b,2300,{a:.008,d:.022,amp:.55,q:.8,am:.4,ar:44});M(b,[420,470,390][i],WOOD,{d:.012,amp:.5});pluck(b,note(0),{at:.018,amp:.6,len:.8,bright:.45});T(b,note(0),{at:.018,a:.01,d:.2,amp:.32});M(b,note(12),STONE,{at:.022,d:.14,amp:[.16,.1,.22][i]})});
  d("buildCrown",3.4,-19.5,{n:2,rev:3,pri:4,gap:.6,tuned:1,ui:1},(b,i)=>{[[0,7,4,12],[7,4,9,12]][i].forEach((s,k)=>{pluck(b,note(s),{at:k*.13,amp:.5,len:1.4});M(b,note(s+12),STONE,{at:k*.13,d:.2,amp:.16})});const t=.56;for(const s of[-12,-5,0,4,7])for(const q of[.998,1.003])T(b,note(s)*q,{at:t-.12,a:.16,h:.6,d:.45,amp:.13,vib:.004,vr:4.8});blow(b,note(16),{at:t,dur:1.3,amp:.26,from:.94});pluck(b,note(24),{at:t,amp:.45,len:1.8});pluck(b,note(12),{at:t,amp:.5,len:2.2});thump(b,56,1.1,.22,t);M(b,note(-12),SKIN,{at:t,d:.14,amp:.4});gong(b,note(-12),{at:t,d:.9,amp:.45,bend:.03,k:.18});hiss(b,.12,.4,t);[16,19,24,28].forEach((s,k)=>M(b,note(s+12),STONE,{at:t+.3+k*.11,d:.3,amp:.12}))});

  /* ---- instruments: {roots (midi), dur, loop, sr, win} f(channels, frequency, midi) ---- */
  const INST={},ins=(k,o,f)=>{INST[k]=Object.assign({roots:[60],dur:1,ch:1,sr:44100,win:.3,f},o)};
  /* periodic partial: frequency is rounded so the loop has no seam */
  function per(b,f,amp,am=0,ac=1){const n=b.length,w=TAU*max(1,Math.round(f*n/S))/n;if(f>S*.45)return;const c=2*cos(w),ph=R()*TAU;let y1=sin(ph-w),y2=sin(ph-2*w);const wa=TAU*ac/n,ca=2*cos(wa),pa=R()*TAU;let z1=sin(pa-wa),z2=sin(pa-2*wa);for(let i=0;i<n;i++){const y=c*y1-y2;y2=y1;y1=y;const z=ca*z1-z2;z2=z1;z1=z;b[i]+=y*amp*(1+am*z)}}
  /* render noise-like material with a crossfaded seam into b */
  function seam(b,amp,f){const x=floor(b.length*.2),t=new Float32Array(b.length+x);f(t);for(let i=0;i<b.length;i++)b[i]+=amp*(i<x?t[i]*sqrt(i/x)+t[b.length+i]*sqrt(1-i/x):t[i])}
  /* plucked: long zither and short lute */
  const body=(b,l)=>{const c=b.slice(),F=l.map(([f,q])=>{const x=filt("bp",q);x.set(f);return x});for(let i=0;i<b.length;i++){let y=c[i];for(let k=0;k<F.length;k++)y+=F[k].run(c[i])*l[k][2];b[i]=y}};
  ins("zheng",{roots:[43,50,57,64,71,78,85],dur:3.2},([b],f)=>{const L=f<150?3.4:f<350?2.9:2.1;K(b,f,{damp:pow(.001,1/(f*L)),bright:.62,s:.32,pos:.085});K(b,f*1.0012,{at:.0004,amp:.4,damp:pow(.001,1/(f*L*.8)),bright:.4,s:.4,pos:.2});body(b,[[230,3,.05],[520,4,.05]]);N(b,2600,{d:.006,amp:.12,q:.8})});
  ins("pipa",{roots:[50,57,64,71,78],dur:1.7},([b],f)=>{K(b,f,{damp:pow(.001,1/(f*(f<300?1.25:.95))),bright:.9,s:.3,pos:.065});body(b,[[620,4,.09],[1350,4,.07]]);M(b,2300,WOOD,{d:.005,amp:.4});N(b,3800,{d:.005,amp:.35,q:.8})});
  /* blown and bowed: t is the note, the players' vibrato is part of the sound */
  const wind=(b,f,{h,vib,dl,rate,at,breath,q,buzz=0,rel=2.6})=>{let ph=0;const B=buzz?filt("bp",1.6):null;if(B)B.set(4300);for(let i=0;i<b.length;i++){const t=i/S,e=min(1,t/at)*(t>rel?exp(-(t-rel)/.18):1),v=1+vib*min(1,max(0,(t-dl)/.6))*sin(TAU*rate*t+.4*sin(t*1.7))-.018*exp(-t/.028);ph+=f*v/S;const x=TAU*ph;let y=0;for(let k=0;k<h.length;k++)if(h[k]&&f*(k+1)<S*.42)y+=h[k]*sin(x*(k+1)+k*.6);if(B)y+=B.run((y>.35?y-.35:0)*(R()*.5+.75))*buzz;b[i]+=y*e*(1+.06*sin(TAU*rate*t+1))*.6}N(b,f*q,{a:at,h:rel-.1,d:.15,amp:breath,q:1.6});N(b,min(6000,f*5),{a:.006,d:.03,amp:breath*2,q:.8})};
  ins("dizi",{roots:[67,74,81],dur:3.3,win:.4},([b],f)=>wind(b,f,{h:[1,.42,.36,.12,.14,.05,.04],vib:.0065,dl:.3,rate:5.3,at:.035,breath:.05,q:2,buzz:.5}));
  ins("xiao",{roots:[55,62,69,76],dur:3.6,win:.4},([b],f)=>wind(b,f,{h:[1,.13,.17,.03,.04],vib:.006,dl:.45,rate:4.4,at:.08,breath:.11,q:1.6,rel:2.9}));
  ins("suona",{roots:[64,71,78],dur:2.8,win:.3},([b],f)=>{wind(b,f,{h:[.5,.8,1,.82,.6,.5,.36,.28,.2,.14,.1,.07],vib:.008,dl:.18,rate:5.9,at:.02,breath:.03,q:3,rel:2.1});body(b,[[1150,3,.12],[2900,3,.1]])});
  /* the flute made of a gourd: a small free reed, hollow like a clarinet, soft at the edge, with a breath of its drone pipe */
  ins("hulusi",{roots:[57,64,71,78],dur:3.3,win:.4},([b],f)=>{wind(b,f,{h:[1,.16,.52,.1,.26,.05,.1],vib:.007,dl:.35,rate:4.8,at:.05,breath:.05,q:2.4,rel:2.7});wind(b,f*.5,{h:[.16,.05,.09],vib:.003,dl:.4,rate:4.1,at:.12,breath:.01,q:2,rel:2.6});body(b,[[640,3,.14],[1500,3,.06]])});
  ins("erhu",{roots:[57,64,71,78],dur:3.4,win:.4},([b],f)=>{let p=0;for(let i=0;i<b.length;i++){const t=i/S,dp=f*(1+.0085*min(1,max(0,(t-.22)/.5))*sin(TAU*5.6*t)-.022*exp(-t/.04))/S;p+=dp;if(p>=1)p-=1;const e=min(1,t/.07)*(t>2.7?exp(-(t-2.7)/.2):1);b[i]=(2*p-1-blep(p,dp))*e*(.86+.14*sin(TAU*5.6*t+.7))}
    const c=b.slice(),F=[[420,3,.8],[980,4,.6],[1750,5,.35],[2900,4,.22]].map(([q,k,a])=>{const x=filt("bp",k);x.set(q);return[x,a]}),L=filt("lp",.7);L.set(min(5200,f*5));for(let i=0;i<b.length;i++){let y=c[i]*.3;for(const[x,a]of F)y+=x.run(c[i])*a*.22;b[i]=L.run(y)}N(b,2300,{a:.03,h:2.5,d:.12,amp:.035,q:1})});
  /* the long war horn: lips that open over the first tenth of a second, a scoop into the note, a breath that is never quite even */
  ins("horn",{roots:[43,50,57,64,71],dur:3.4,win:.4},([b],f)=>{for(const[q,g]of[[1,.6],[1.0041,.09]]){let p=R(),w=0,u=0;for(let i=0;i<b.length;i++){if(!(i&255))u=(R()*2-1)*.004;w+=(u-w)*.0012;const t=i/S,dp=f*q*(1+w-.045*exp(-t/.045)+.0035*min(1,max(0,(t-.5)/.6))*sin(TAU*4.6*t))/S;p+=dp;if(p>=1)p-=1;b[i]+=(2*p-1-blep(p,dp))*g*min(1,t/.055)*(t>2.7?exp(-(t-2.7)/.2):1)*(.8+.2*min(1,t/.5))}}
    const c=b.slice(),A=filt("lp",.8),B=filt("lp",.7),F=filt("bp",1.6);F.set(min(1500,f*4));for(let i=0;i<b.length;i++){if(!(i&15)){const t=i/S,o=min(1,t/.11);A.set(f*1.2+(min(3000,f*8)-f*1.2)*o*(.74+.26*exp(-t/.5)));B.set(min(4200,f*11))}b[i]=B.run(A.run(c[i]))+F.run(c[i])*.05}N(b,f*3,{a:.02,h:2.5,d:.15,amp:.03,q:1.2})});
  /* the court's row of bronze bells, struck with a wooden hammer; the silk needle: a plucked string stopped at once */
  ins("bells",{roots:[57,64,71,78],dur:2.8,win:.3},([b],f)=>{M(b,f,[[1,1,1],[.5,.28,1.2],[2.01,.42,.55],[2.74,.24,.38],[3.76,.2,.26],[5.41,.14,.18],[7.62,.08,.1]],{d:.72,beat:.0014,a:.0015,amp:.8});M(b,f*1.5,WOOD,{d:.016,amp:.16});click(b,.08)});
  ins("needle",{roots:[54,61,68,75,82],dur:.7,win:.12},([b],f)=>{K(b,f,{damp:pow(.001,1/(f*.34)),bright:.95,s:.34,pos:.11});M(b,f,STONE,{d:.055,amp:.2});M(b,2700,WOOD,{d:.004,amp:.3});N(b,4400,{d:.004,amp:.3,q:.8})});
  /* stone, bronze, wood */
  ins("stone",{roots:[67,74,81,88],dur:2.2},([b],f)=>{M(b,f,STONE,{d:.62,amp:.8,bright:.8});M(b,f*.5,WOOD,{d:.02,amp:.15});click(b,.08)});
  ins("gongS",{dur:1.1,win:.15},([b])=>{gong(b,587,{d:.36,amp:1,bend:.075,k:.06});click(b,.2)});
  ins("gongB",{roots:[38],dur:7,win:.4},([b],f)=>{gong(b,f,{d:2.4,amp:1,bend:-.035,k:.5,a:.02});gong(b,f*2.02,{d:1.5,amp:.5,bend:-.02,k:.4,a:.03});thump(b,55,.5,.14);N(b,2300,{a:.12,d:.7,amp:.05,q:.6})});
  ins("cym",{dur:1.6,win:.12},([b])=>{for(const q of[1,1.37,1.83,2.41])M(b,940*q,PLATE,{d:.22,amp:.18,jit:.03});hiss(b,.8,.26);N(b,3300,{d:.12,amp:.5,q:.7})});
  ins("fish",{dur:.35,win:.06},([b])=>{M(b,505,[[1,1,1],[2.09,.3,.45],[3.4,.1,.2]],{d:.045,amp:1});T(b,252,{g:238,k:.02,d:.03,amp:.35});click(b,.2)});
  ins("clap",{dur:.3,win:.05},([b])=>{for(const[t,a]of[[0,.5],[.011,1]]){M(b,1290,WOOD,{at:t,d:.013,amp:a});M(b,1720,WOOD,{at:t,d:.01,amp:a*.6});click(b,.6*a,t)}});
  ins("rings",{dur:.45,win:.08},([b])=>{links(b,9,.1,.45,0,3000,5600);M(b,1240,STONE,{d:.07,amp:.12})});
  /* skins: great drum, hall drum, small drum, rim */
  ins("big",{dur:2,win:.2},([b])=>{T(b,150,{g:49,k:.028,d:.32,amp:1.25});M(b,91,SKIN,{d:.16,amp:.6});N(b,800,{g:170,type:"lp",d:.05,amp:.8});M(b,740,WOOD,{d:.01,amp:.25});click(b,.15);drive(b,1.35)});
  /* three great drums that never fall quite together */
  ins("war",{dur:2.4,win:.2},([b])=>{for(const[t,f,a]of[[0,46,1],[.011,51,.75],[.024,43,.8]]){T(b,f*3.3,{at:t,g:f,k:.03,d:.34,amp:1.1*a});M(b,f*1.8,SKIN,{at:t,d:.17,amp:.45*a});N(b,1000,{at:t,g:180,k:.025,type:"lp",d:.05,amp:.6*a})}M(b,610,WOOD,{d:.012,amp:.28});click(b,.18);drive(b,1.45)});
  ins("mid",{dur:.9,win:.12},([b])=>{T(b,235,{g:104,k:.018,d:.13,amp:1});M(b,186,SKIN,{d:.07,amp:.45});N(b,1200,{type:"lp",d:.014,amp:.7});click(b,.22)});
  ins("tom",{dur:.5,win:.08},([b])=>{T(b,390,{g:238,k:.012,d:.05,amp:.9});M(b,410,SKIN,{d:.035,amp:.6});N(b,2400,{d:.01,amp:.5,q:.8});click(b,.25)});
  ins("rim",{dur:.3,win:.06},([b])=>{M(b,860,WOOD,{d:.02,amp:1});M(b,420,SKIN,{d:.02,amp:.4});N(b,2600,{d:.008,amp:.5,q:.8});click(b,.35)});
  /* low strings: short bow strokes and a plucked bass lute */
  ins("stac",{roots:[33,40,47,54],dur:.8,win:.15},([b],f)=>{for(const q of[1,1.004,.5])T(b,f*q,{type:1,a:.008,h:.05,d:.085,amp:q<1?.25:.4});const c=b.slice(),F=filt("lp",.9);for(let i=0;i<b.length;i++){if(!(i&15)){const t=i/S;F.set(min(3400,f*5)+3000*exp(-t/.06))}b[i]=F.run(c[i])}N(b,1700,{a:.004,d:.03,amp:.09,q:1})});
  ins("ruan",{roots:[33,40,47,54],dur:1.6,win:.2},([b],f)=>{K(b,f,{damp:pow(.001,1/(f*1.5)),bright:.6,s:.42,pos:.13});T(b,f,{g:f,a:.004,d:.22,amp:.5});body(b,[[190,2,.08],[410,3,.06]]);M(b,900,WOOD,{d:.008,amp:.2})});
  const L4=4.8,vox=(F,air)=>(chs,f)=>{
    for(let v=0;v<6;v++){const t=new Float32Array(chs[0].length),df=f*pow(2,rr(-8,8)/1200)*(v===5&&f>150?.5:1),pan=v/5;for(let h=1;h*df<4300;h++){let a=.03;for(const[c,w,g]of F)a+=g*exp(-.5*pow((h*df-c)/w,2));per(t,h*df,a/pow(h,.55),.25,1+floor(R()*4))}const l=cos(pan*PI/2),r=sin(pan*PI/2);for(let i=0;i<t.length;i++){chs[0][i]+=t[i]*l;chs[1][i]+=t[i]*r}}
    for(const c of chs)seam(c,air,t=>N(t,F[1][0],{h:9,q:1.2,d:1}))};
  /* mouth organ: free reeds, a little breath in the level */
  ins("sheng",{roots:[52,59,66,73],dur:L4,ch:2,loop:1,sr:32000},(chs,f)=>{const H=[1,.62,.66,.34,.4,.2,.22,.12,.1,.06];chs.forEach((c,i)=>{const w=1+floor(R()*2);H.forEach((a,h)=>{per(c,f*(h+1),a*.5,.12,w);per(c,f*(h+1)*(1.0014+i*.0006),a*.3,.2,w+1)});seam(c,.03,t=>N(t,f*3,{h:9,q:1,d:1}))})});
  ins("drone",{roots:[38],dur:7.5,ch:2,loop:1,sr:22050},(chs,f)=>{chs.forEach((c,i)=>{for(let h=1;h<=16;h++)for(const q of[1,1.0035+i*.001])per(c,f*h*q,.55/pow(h,1.15)*(h===2?1.2:1),.45,1+floor(R()*5));seam(c,.035,t=>N(t,360,{h:14,q:1.4,d:1,am:.5,ar:1.6}))})});
  /* cast loops, one per family of schools */
  const loopS=(k,f)=>ins(k,{dur:2,ch:1,loop:1,win:.4},([b])=>f(b));
  /* these four families only speak where a recorded one is missing */for(const k of["xiao","erhu","hulusi","sheng","stac","drone"])INST[k].lazy=1;
  loopS("cl_fire",b=>{seam(b,.7,t=>N(t,420,{h:5,d:1,type:"lp",am:.4,ar:11}));seam(b,.5,t=>N(t,2300,{h:5,d:1,dust:70,q:1.3}))});
  loopS("cl_ice",b=>{for(const f of[880,1322,1764])per(b,f,.2,.8,3+floor(R()*6));seam(b,.4,t=>N(t,4200,{h:5,d:1,dust:120,q:1.6}))});
  loopS("cl_holy",b=>{for(const f of[294,440,587,881])for(const q of[1,1.004])per(b,f*q,.22,.4,2+floor(R()*4));seam(b,.08,t=>N(t,2600,{h:5,d:1,q:1.4}))});
  loopS("cl_dark",b=>{for(const f of[73,78,110,147])per(b,f,.3,.6,3+floor(R()*6));seam(b,.3,t=>N(t,1300,{h:5,d:1,q:2.6,am:.8,ar:7}))});
  loopS("cl_wind",b=>{seam(b,.7,t=>N(t,620,{h:5,d:1,q:1.2,am:.5,ar:4}));per(b,220,.12,.5,3)});

  /* ---- real drums, bronze and wood under the great common sounds, when the pieces of COMMON are decoded: [piece, options] painted over the finished sound ---- */
  const REAL={slam:[["bd1",{r:.95,amp:.7}]],bossSlam:[["bd3",{r:1,amp:.9}],["timp",{r:.72,amp:.5}]],deep4:[["bd1",{r:.88,amp:.75}]],deep5:[["bd3",{r:1.05,amp:.8}],["timp",{r:.8,amp:.55}]],
    deepU:[["bd3",{r:.92,amp:1}],["timp",{r:.62,amp:.7}],["gong1",{r:.58,amp:.5}],["crash",{r:.8,amp:.3}]],burst3:[["bd1",{r:1.05,amp:.6}]],burst5:[["bd3",{amp:.8}],["crash",{r:.9,amp:.25,d:.6}]],
    gong:[["gong1",{r:1.08,amp:.9}]],bossPhase:[["gong1",{at:.78,r:.72,amp:.7}],["timp",{at:.78,r:.7,amp:.7}],["crash",{at:.78,r:.85,amp:.3}]],warDrum:[["timp",{r:.62,amp:.8}],["bd1",{r:.8,amp:.6}]],drum:[["timp",{r:.78,amp:.8}]],
    artDrum:[["timp",{r:1.25,amp:.35,d:.2}],["timp",{at:.075,r:1.25,amp:.45,d:.2}],["timp",{at:.15,r:.8,amp:.7}]],execute:[["wb1",{r:.62,amp:.7}],["bd1",{r:.85,amp:.6}]]};
  for(const n in REAL)if(SFX[n]){const f=SFX[n].f;SFX[n].f=(b,i)=>{f(b,i);for(const[p,o]of REAL[n])if(SMP[p])P(b,p,o)}}
  for(const n in SFX)if(n.startsWith("crit_")){const f=SFX[n].f;SFX[n].f=(b,i)=>{f(b,i);if(SMP.slap1){P(b,"slap1",{r:[1,.82,1.2,.92][i],amp:.6});P(b,"wb1",{r:[.8,.62,1,.7][i],amp:.4});P(b,"crashS",{r:[1,.9,1.15,1.05][i],amp:.22,d:.25})}}}
  /* ---- the heroes: audio-heroes.js gives one table per class, see its head. Names: vL vH light and heavy swing, vl vh vF hits, vC critical, vt vT the weight under light and heavy hits, s_<ability> signature,
     e_<ability> its element alone (fusions), n_<node> a changed skill, y? the voice of the hero, k? his small percussion, r_<name> a shared name in his matter ---- */
  const HERO={},TAKES=[["L",.3,-30.5,5,{rev:0,pri:0,gap:.04}],["H",.66,-29.5,4,{rev:0,pri:1,gap:.05}],["l",.32,-25.2,8,{rev:0,pri:1,gap:.045}],["h",.7,-22.6,5,{rev:1,pri:3,gap:.06}],["F",1.6,-20.8,4,{rev:2,pri:3,gap:.12}],["C",.75,-20.6,4,{rev:1,pri:4,gap:.07}]],
    SAY=[["Effort",.55,-27.5,4,{rev:1,pri:2,gap:.4}],["Hurt",.6,-24.5,4,{rev:1,pri:3,gap:.5}],["Low",1.4,-26,1,{rev:2,pri:3,gap:3}],["Ult",2,-20.5,2,{rev:3,pri:4,gap:1}]];
  let ROLE={};const mk=(n,c,dur,db,x,f)=>{SFX[n]=Object.assign({dur,db,n:1,gap:.05,rev:1,pri:2,own:c,f},x)};
  /* t of a signature: seconds from the button to the main blow of the skill in the game. Where the weight of the painting falls is measured once: its loudest moment */
  function squeeze(l){if(!l.t)return;if(l.w&&!l.q)l.q=min(2.1,max(.4,l.t/l.w));if(!l.q){const w=buf(3);l.p[2](w,0);let m=0,j=0;for(let i=0;i<w.length;i+=441){let e=0;for(let k=i;k<min(w.length,i+882);k++)e+=w[k]*w[k];if(e>m*1.1){m=e;j=i}}l.w=max(.02,j/S);l.q=min(2.1,max(.4,l.t/l.w))}TQ=l.q}
  /* the weapon in front, the finer painting of the hero under it (see CORE in audio-heroes.js). Both are levelled by ear before they meet */
  const even=(b,db)=>{const k=pow(10,(db-loud([b],min(.1,b.length/S)))/20);for(let i=0;i<b.length;i++)b[i]*=k},FULL=[.05,.16,.28,.42];
  function voiced(b,i,k,h){const q=h.core,c=buf(b.length/S),n=i>>1,r=[1,1.05,.97,1.03,.98][i%5];h[k](c,i);q.eq(c);even(c,-20+q.under);
    if(k==="L")q.air(b,{dur:.24,s:.15},i);else if(k==="H")q.air(b,{dur:.6,s:.9},i);else if(k==="l")q.hit(b,{s:FULL[n],r:r*[1,1.04,1.02,.96][n]},i);else if(k==="h")q.hit(b,{s:.72,r},i);
    else if(k==="F"){q.hit(b,{s:1,r},i);q.fin(b,i)}else{q.crit(b,i);q.hit(b,{at:.004,s:.6,a:.8,r:r*1.12},i)}
    even(b,-20);for(let j=0;j<b.length;j++)b[j]+=c[j]}
  /* the weight under a weapon: one low knock with the hit, gone after a tenth of a second and dark enough that the weapon keeps its voice. Felt, not heard as a second sound.
     low of a weapon (CORE): pitch, length, skin, softness of the start, dB more or less. A light hand (s 0) is higher and half as long */
  const weight=(b,[f,l,skin,a=.0015],s,i)=>{f*=(s?1:1.42)*[1,1.05,.955][i%3];l*=s?1:.6;T(b,f*2.8,{g:f,k:s?.013:.009,a,h:l*.55,d:l*.8,amp:1});M(b,f*1.75,SKIN,{a,d:l*.8,amp:skin});N(b,380,{type:"lp",a,d:.01,amp:.4});drive(b,1.7);lpf(b,s?300:360);lpf(b,s?420:500)};
  /* shared names are struck with the weapon too */
  const armed=h=>{const q=h.core;return q?h.arm||(h.arm=Object.assign({},h,{hit(b,o,i){q.hit(b,Object.assign({},o,{a:(o.a??1)*.9}),i||0);h.hit(b,Object.assign({},o,{a:(o.a??1)*.35}),i)},air(b,o,i){q.air(b,Object.assign({},o,{a:(o.a??1)*.8}),i||0);h.air(b,Object.assign({},o,{a:(o.a??1)*.4}),i)}})):h};
  function heroes(make){const q=make(kit);ROLE=q.ROLE;Object.assign(HERO,q.HERO);
    for(const c in HERO){const h=HERO[c];
      for(const[k,dur,db,n,x]of TAKES)mk("v"+k+"_"+c,c,dur,db+(k==="L"||k==="H"?h.core&&h.core.swing||0:0),Object.assign({n},x),h.core?(b,i)=>voiced(b,i,k,h):(b,i)=>h[k](b,i));
      if(h.core)["t","T"].forEach((k,s)=>mk("v"+k+"_"+c,c,s?.32:.2,(s?-14:-26)+(h.core.low[4]||0),{n:3,gap:0,rev:0,pri:2+s,steady:1},(b,i)=>weight(b,h.core.low,s,i)));
      SAY.forEach(([k,dur,db,n,x],j)=>mk("y"+k+"_"+c,c,dur,db,Object.assign({n},x),(b,i)=>h.say(b,i,j)));
      for(const k of["d","t","k","c","B"])mk("k"+k+"_"+c,c,{d:.2,t:.3,k:.25,c:.7,B:.9}[k],-26,{n:2,gap:0,rev:1,pri:2},(b,i)=>h.kit[k](b,i));
      for(const id in h.sig){const l=h.sig[id],big=l.ult;mk("s_"+id+"_"+c,c,l.dur||(big?3:1.3),(l.db||(big?-19:-22.5)),{n:big?1:2,gap:.12,rev:big?3:2,pri:big?4:3,tuned:1},(b,i)=>{squeeze(l);for(const f of l.p)f(b,i);TQ=1;if(l.drive)drive(b,l.drive)});
        mk("e_"+id+"_"+c,c,.9,-25.5,{n:1,gap:.1,rev:2,pri:3,tuned:1},b=>{const w=buf(1.7);l.p[1](w,0);const m=peak(w)*.05;let i=0;while(i<w.length&&abs(w[i])<m)i++;b.set(w.subarray(max(0,i-40),max(0,i-40)+b.length))})}
      h.cls=c}}
  /* a shared name in the matter of hero c. The table of the hero first, then ROLE. false: the name stays common */
  function role(name,c){const n="r_"+name+"_"+c;if(SFX[n])return n;const h=HERO[c],o=SFX[name]||q0[name];if(!h||!o||o.ui||o.own)return"";const f=h.role&&h.role[name]||ROLE[name]&&((b,i)=>ROLE[name](b,i,armed(h)));if(!f)return"";
    mk(n,c,o.dur,o.db,{n:o.pri>3||o.dur>1.7?2:Math.min(3,Math.max(2,o.n)),gap:o.gap,rev:o.rev,pri:o.pri,tuned:o.tuned,lead:o.lead},f);return n}
  /* names some heroes use that never had a common sound */
  const q0={pop:{dur:.25,db:-29,n:3,gap:.05,rev:1,pri:1},throw:{dur:.35,db:-29,n:3,gap:.05,rev:0,pri:1},cloth:{dur:.4,db:-31,n:3,gap:.05,rev:0,pri:1},shard:{dur:.4,db:-28,n:3,gap:.05,rev:1,pri:1},whistle:{dur:.5,db:-27,n:2,gap:.1,rev:2,pri:2},block:{dur:.7,db:-24,n:3,gap:.08,rev:1,pri:2}};
  /* a changed skill: the colour of its path, with an own rhythm and an own line of notes for every node */
  function node(id,path,c){const n="n_"+path+"_"+id+"_"+c;if(SFX[n])return n;const h=HERO[c];if(!h||!h.path||!h.path[path])return"";const s=hash(id),q=rng(s),k=2+floor(q()*3),t=[0],l=[];for(let i=1;i<k;i++)t.push(t[i-1]+[.07,.1,.15,.05][floor(q()*4)]);const up=q()<.5?-1:1,o=floor(q()*4);for(let i=0;i<k;i++)l.push([0,2,4,7,9,12,14,16][min(7,max(0,o+up*i+(up<0?3:0)))]);
    mk(n,c,1.1,-26,{gap:.12,rev:2,pri:2,tuned:1},b=>t.forEach((at,i)=>h.path[path](b,{at,n:l[i],a:i===k-1?1:.6+.1*i,last:i===k-1,i})));return n}
  /* names made on demand: r_<shared name>_<class>, n_<path>_<node>_<class> */
  const later=n=>{const m=/^(r|n_(\d))_(.+)_([a-z]+)$/.exec(n);if(m)m[2]?node(m[3],+m[2],m[4]):role(m[3],m[4]);return SFX[n]};
  const load=(n,x)=>{if(x)SMP[n]=x;else delete SMP[n]},modes=o=>Object.assign(MODE,o);
  const finish=(chs,win,target)=>{for(const c of chs)hpf(c,24);const k=pow(10,(target-loud(chs,win))/20);for(const c of chs)for(let i=0;i<c.length;i++)c[i]*=k;return chs};
  /* one-shots: soft start against clicks and a closed tail */
  const edge=c=>{const a=min(24,c.length),z=max(min(c.length,floor(S*.03)),floor(c.length*.22));for(let i=0;i<a;i++)c[i]*=i/a;for(let i=0;i<z;i++){const u=i/z;c[c.length-1-i]*=u*(2-u)}};
  /* the instruments of the songs and the sounds of the places (audio-songs.js, audio-places.js) are only rendered for the song or the map that plays */
  function songs(make){const q=make(Object.assign({raw:n=>SMP[n],rate:()=>S,per,seam,vox,INST},kit));for(const k in q)ins(k,Object.assign({lazy:1},q[k][0]),q[k][1])}
  const kit={min,max,sin,cos,exp,pow,floor,abs,sqrt,PI,rr,hz,note,PEN,T,N,W,M,K,P,creak,gong,hiss,pluck,blow,thump,click,links,shards,bubbles,hpf,lpf,peak,drive,body,cymb,knocks,thud,crackle,throat,filt,sv,rng,STONE,GONG,PLATE,GLASS,WOOD,SKIN,COIN,CLAY,FEATHER,SFX,MAT,has:n=>!!SMP[n],i0:at=>floor(at*S*TQ),len:b=>b.length/S,S:44100};
  return{SFX,INST,HERO,songs,heroes,role,node,load,modes,kit,hz,rng,hash,own:c=>{const l=[];for(const k in SFX)if(SFX[k].own===c)for(let i=0;i<SFX[k].n;i++)l.push(k+"#"+i);return l},keys:()=>{const l=[];for(const k in SFX)if(!SFX[k].own)for(let i=0;i<SFX[k].n;i++)l.push(k+"#"+i);for(const k in INST)if(!INST[k].lazy)for(const m of INST[k].roots)l.push(k+"@"+m);return l},
    /* every buffer is levelled to -20 dB weighted loudness, the mix decides from there */
    render(key){
      R=rng(hash(key));const s=key.split("#");
      if(s.length>1){S=44100;const o=SFX[s[0]]||later(s[0]),b=buf(o.dur);o.f(b,+s[1]);finish([b],.1,-20);/* sparks and dust: no lonely needles above the blow */if(o.own||o.soft)for(let i=0;i<b.length;i++){const a=abs(b[i]);if(a>.4)b[i]=(b[i]<0?-1:1)*(.4+.25*tanh((a-.4)/.25))}edge(b);return{chs:[b],sr:S}}
      const[k,m]=key.split("@"),o=INST[k];S=o.sr;const chs=[];for(let i=0;i<o.ch;i++)chs.push(buf(o.dur));o.f(chs,hz(+m),+m);finish(chs,o.win,-20);if(!o.loop)chs.forEach(edge);const sr=S;S=44100;return{chs,sr}},
    /* impulse response: a wide courtyard, near walls and a short soft tail */
    room(sr){S=sr;R=rng(77);const n=2.1,out=[];for(let c=0;c<2;c++){const b=buf(n);N(b,420,{at:.014,type:"lp",a:.012,d:.36,amp:.5});N(b,1500,{at:.012,a:.006,d:.3,amp:.46,q:.6});N(b,4200,{at:.01,a:.003,d:.15,amp:.3,q:.7});for(let i=0;i<9;i++){const j=floor((.011+R()*.07)*S);b[j]+=(R()<.5?-1:1)*rr(1,2.6)}hpf(b,140);edge(b);out.push(b)}S=44100;return out}};
}
const D=DSP(),clamp=(v,a,b)=>v<a?a:v>b?b:v,dB=v=>Math.pow(10,v/20);

/* ---- sample bank: filled by a worker, or in small pieces on this thread when workers are not allowed ---- */
const bank=new Map();
const toBuffer=r=>{const b=new AudioBuffer({length:r.chs[0].length,numberOfChannels:r.chs.length,sampleRate:r.sr});r.chs.forEach((c,i)=>b.copyToChannel(c,i));return b};
const get=(key,sync)=>{let b=bank.get(key);if(!b&&sync){b=toBuffer(D.render(key));bank.set(key,b)}return b||null};
let queue=null,worker=null,flying=null,busy=false;
const first=l=>{if(!queue)return;const s=new Set(l);queue=l.filter(k=>queue.includes(k)).concat(queue.filter(k=>!s.has(k)))};
function next(){
  while(queue.length&&bank.has(queue[0]))queue.shift();
  if(!queue.length){if(worker){worker.terminate();worker=null}flying=null;busy=false;return}
  flying=queue.shift();
  if(worker)worker.postMessage(flying);else setTimeout(()=>{try{get(flying,true)}catch(x){NB.fail(x,"audio render "+flying)}next()},12);
}
/* one worker while there is something to render */
function staff(){
  try{
    const url=URL.createObjectURL(new Blob(["\"use strict\";const D=("+DSP.toString()+")();"+(NB.voices?"D.heroes("+NB.voices.toString()+");":"")+[NB.songs,NB.placeSounds].map(f=>f?"D.songs("+f.toString()+");":"").join("")+"D.modes("+JSON.stringify(MODES)+");onmessage=e=>{if(e.data.raw){D.load(e.data.raw,e.data.x);return}const r=D.render(e.data);postMessage({key:e.data,chs:r.chs,sr:r.sr},r.chs.map(c=>c.buffer))}"],{type:"text/javascript"}));
    worker=new Worker(url);for(const[n,x]of raw)if(x)worker.postMessage({raw:n,x});
    worker.onmessage=e=>{const r=e.data;if(!bank.has(r.key))bank.set(r.key,toBuffer(r));next()};
    worker.onerror=e=>{e.preventDefault&&e.preventDefault();worker=null;if(flying)queue.unshift(flying);next()};
  }catch(x){worker=null}
}
/* ---- recorded raw material: NB.samples (audio-samples.js) holds small mp3 pieces as text. One piece per step of the timer is decoded away from the main thread;
   the click of "sync" shows how much silence this browser's decoder puts in front of all of them. raw: name -> samples, null when it cannot be read ---- */
const raw=new Map(),MODES={};let lag=null,coder=null;
const text=s=>{const a=atob(s),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u.buffer};
function decode(n){const q=NB.samples&&NB.samples[n];if(raw.has(n)||!q||!q.d)return Promise.resolve();raw.set(n,null);
  return new Promise(ok=>{const no=()=>ok();try{coder=coder||new OfflineAudioContext(1,1,44100);coder.decodeAudioData(text(q.d),b=>{try{let x=b.getChannelData(0);
      if(n==="sync"){let i=0;while(i<x.length&&Math.abs(x[i])<.35)i++;lag=i<x.length?Math.max(0,i-q.on):null;return ok()}
      if(lag!==null){x=x.slice(lag,lag+q.n);let m=1e-9;for(let i=0;i<x.length;i++)m=Math.max(m,Math.abs(x[i]));for(let i=0;i<x.length;i++)x[i]/=m;raw.set(n,x);D.load(n,x);if(worker)worker.postMessage({raw:n,x})}ok()}catch(e){no()}},no)}catch(e){no()}})}
/* need(list): resolves when every piece of the list is there or known to be missing. Never later than three seconds */
const need=l=>new Promise(ok=>{let i=0,done=false;const end=()=>{if(!done){done=true;ok()}},step=()=>{if(i>=l.length)return end();decode(l[i++]).then(()=>setTimeout(step,0))};setTimeout(end,3000);decode("sync").then(()=>{step();step();step()})});
/* the pieces and the buffers of one song or one map: decode, then render, both in the background. x: {need:[keys], use:[pieces], asked} */
const gather=l=>new Promise(ok=>{let i=0,n=0,done=false;const end=()=>{if(!done){done=true;ok()}},step=()=>{if(i>=l.length)return n<1&&end();n++;decode(l[i++]).then(()=>{n--;setTimeout(step,0)})};setTimeout(end,12000);decode("sync").then(()=>{for(let k=0;k<4;k++)step();if(!l.length)end()})});
const coming=new Set();function summon(x){if(!queue)return;coming.add(x);if(!x.asked){x.asked=1;gather(x.use).then(()=>{x.asked=2;summon(x)});return}if(x.asked<2)return;const m=x.need.filter(k=>!bank.has(k)&&k!==flying&&!queue.includes(k));if(m.length)urge(m);else first(x.need)}
/* what was played long ago leaves the memory again, and the recordings with it */
const recent=[];function forget(x){coming.delete(x);const i=recent.indexOf(x);if(i>=0)recent.splice(i,1);recent.unshift(x);for(const n of x.use)if(NB.samples&&NB.samples[n]&&NB.samples[n].keep&&![...coming].some(y=>y.use.includes(n))){raw.delete(n);D.load(n,null);if(worker)worker.postMessage({raw:n,x:null})}
  for(const p of[1,0]){const l=recent.filter(y=>+!!y.place===p);while(l.length>(p?3:4)){const o=l.pop();recent.splice(recent.indexOf(o),1);o.asked=0;for(const k of o.need)if(!recent.some(y=>y.need.includes(k))&&(D.INST[k.split("@")[0]]||{}).lazy)bank.delete(k)}}}
/* pieces every fight uses: the floor under great blows, drums and bronze of the common sounds */
const COMMON=["bd1","bd3","timp","gong1","crash","crashS","wb1","slap1"];
let cast="",common=null,look="",lookT=0;
const pieces=c=>{const h=D.HERO[c];return h&&h.use?h.use.split(" "):[]};
/* the voices of one hero, in front of everything else; the voices and the raw material of the one before him leave. His pieces are decoded first, the synthesised common sounds speak until then */
function order(c){
  if(!queue||!c)return;if(cast&&cast!==c){asked.clear();for(const k of[...bank.keys()])if(k.split("#")[0].endsWith("_"+cast))bank.delete(k);const keep=new Set([...COMMON,...pieces(c)]);for(const n of raw.keys())if(n!=="sync"&&!keep.has(n)&&!(NB.samples[n]&&NB.samples[n].keep)){raw.delete(n);D.load(n,null)}}
  cast=c;need(pieces(c)).then(()=>{if(cast===c)enlist(c)})}
/* learned nodes that change a skill, slot by slot */
const learned=(slot)=>{const h=NB.hero,b=h&&NB.builds&&NB.builds[h.cls];return b&&b.nodes&&NB.rank?b.nodes.filter(n=>n.change&&(!slot||n.slot===slot)&&NB.rank(n.id)>0):[]};
const nodeKey=n=>D.node(n.id,n.path||0,cast);
function enlist(c){
  const takes=n=>Array.from({length:D.SFX[n].n},(_,i)=>n+"#"+i),h=D.HERO[c]||{};
  const l=[...["vL","vl","vH","vh"].map(k=>k+"_"+c+"#0"),...["vt","vT"].flatMap(k=>takes(k+"_"+c)),...D.own(c).filter(k=>!/^[rn]_/.test(k)&&!/^v([LlHh]_\w+#0$|t|T)/.test(k)),...learned().map(nodeKey).filter(Boolean).flatMap(takes),...(h.want||"").split(" ").map(n=>n&&D.role(n,c)).filter(Boolean).flatMap(takes),...[(VOX[c]||[])[0],"zheng","big","tom","rim","gongS","cym","clap"].flatMap(i=>i?D.INST[i].roots.map(m=>i+"@"+m):[])].filter(k=>!bank.has(k)&&k!==flying);urge(l)}
/* render these before everything else */
function urge(l){if(!queue||!l.length)return;
  const q=new Set(l);queue=l.concat(queue.filter(k=>!q.has(k)));if(!busy){busy=true;staff();next()}
}
let begun=false;
function fill(){
  if(begun)return;begun=true;const s=NB.samples||{};for(const n in s)if(s[n].m)MODES[n]=s[n].m;D.modes(MODES);if(NB.voices)try{D.heroes(NB.voices)}catch(x){NB.fail(x,"audio heroes")}for(const f of[NB.songs,NB.placeSounds])if(f)try{D.songs(f)}catch(x){NB.fail(x,"audio songs")}
  need(COMMON).then(work)}
function work(){
  queue=D.keys();busy=true;
  first([...["uiHover","uiClick","uiOpen","uiClose"].flatMap(k=>Array.from({length:D.SFX[k].n},(_,i)=>k+"#"+i)),...queue.filter(k=>k.includes("#"))]);
  staff();
  next();order(NB.hero&&NB.hero.cls||look);
}

/* ===================================================== 2 mixer ===================================================== */
function mixer(ctx){
  const gain=(v,to)=>{const n=ctx.createGain();n.gain.value=v;if(to)n.connect(to);return n};
  const M={ctx,gain};
  const comp=(th,kn,ra,at,re)=>{const c=ctx.createDynamicsCompressor();c.threshold.value=th;c.knee.value=kn;c.ratio.value=ra;c.attack.value=at;c.release.value=re;return c};
  /* safety: straight until .8, then rounded, never above .97 */
  const clip=ctx.createWaveShaper(),cv=new Float32Array(2049);for(let i=0;i<2049;i++){const x=i/1024-1,a=Math.abs(x);cv[i]=Math.sign(x)*(a<.8?a:.8+.17*Math.tanh((a-.8)/.17))}clip.curve=cv;clip.connect(ctx.destination);
  /* the web audio compressor adds make-up gain by itself; the two gains take it back out */
  const lim=comp(-4,0,20,.001,.09),limG=gain(.77,clip);lim.connect(limG);
  const cg=gain(.6,lim),cmp=comp(-18,14,2.4,.012,.2);cmp.connect(cg);
  M.master=gain(1,cmp);M.gate=gain(1,M.master);
  const conv=ctx.createConvolver(),ir=D.room(ctx.sampleRate);conv.buffer=toBuffer({chs:ir,sr:ctx.sampleRate});M.revOut=gain(1.5,M.gate);conv.connect(M.revOut);
  const rhp=ctx.createBiquadFilter();rhp.type="highpass";rhp.frequency.value=170;rhp.connect(conv);
  M.mVol=gain(1,M.gate);M.mDuck=gain(1,M.mVol);M.mLP=ctx.createBiquadFilter();M.mLP.type="lowpass";M.mLP.frequency.value=19000;M.mLP.Q.value=.3;M.mLP.connect(M.mDuck);const air=ctx.createBiquadFilter();air.type="highshelf";air.frequency.value=2600;air.gain.value=2;air.connect(M.mLP);M.music=air;
  M.wVol=gain(1,rhp);M.wet=gain(1,M.wVol);
  M.sVol=gain(1,M.gate);M.sfx=gain(1,M.sVol);M.small=gain(1,M.sfx);/* the sounds of the map: audio-places.js */M.place=gain(1.4,M.sVol);M.hVol=gain(1,M.master);M.hit=gain(1,M.hVol);M.sWet=gain(1,rhp);M.send=[0,.1,.26,.42].map(v=>v?gain(v,M.sWet):null);
  M.volumes=(m,s,now)=>{/* 1.5: measured in real fights, blows still stand 12 dB and more above the music */const a=m>0?1.5*Math.pow(m/.6,1.4):0,b=s>0?Math.pow(s/.8,1.4):0;for(const[p,v]of[[M.mVol.gain,a],[M.wVol.gain,a],[M.sVol.gain,b],[M.hVol.gain,b],[M.sWet.gain,b]])p.setTargetAtTime(v,now,.03)};
  return M;
}

/* ===================================================== 3 music ===================================================== */
/* The player of the scores. The pieces themselves, their instruments and how a score is written: audio-songs.js. Every piece has its own tempo, bar and scale;
   a piece is a row of parts (form) and a row of layers, each layer with a window of intensity, so the orchestra follows the fight. Where the game meets the music:
   a king comes in: silence, one stroke on the great drum, then his piece (pump); the hero nearly dead: only the few layers that stay (thin); the last foe of a room:
   the music falls back behind a closing phrase (cadence); T.go and T.stay ask for a part and hold it (kings with three heads, the open palm in heaven) */
const SCALES={gong:[0,2,4,7,9],shang:[0,2,5,7,10],jue:[0,3,5,8,10],zhi:[0,2,5,7,9],yu:[0,3,5,7,10],sour:[0,1,4,6,9],moth:[0,1,5,6,10]},
  SHAPE={o:[0,7],s:[0,2,7],f:[0,5,7],q:[0,5,10],m:[0,3,7],M:[0,4,7],d:[0,3,6],t:[0,6]};
const TRACKS={};
const chordOf=c=>{const r=parseInt(c);return SHAPE[c.replace(/^\d+/,"")].map(v=>v+r)};
/* one written line: [#b]degree, further strings of the same stroke with +, :steps, ornaments (see the head of audio-songs.js) */
const line=s=>s.split(" ").filter(Boolean).map(q=>{const m=/^([#b]?)(r|-?\d+)((?:\+[#b]?-?\d+)*):(\d+)([\/\\^~'*(%]*)$/.exec(q);if(!m)throw Error("score: "+q);const one=x=>{const b=/^([#b]?)(-?\d+)$/.exec(x);return[+b[2],b[1]==="#"?1:b[1]==="b"?-1:0]};
  return{g:m[2]==="r"?null:[one(m[1]+m[2]),...m[3].split("+").filter(Boolean).map(one)],l:+m[4],o:m[5]}});
function score(T){for(const n in T){const d=T[n];TRACKS[n]=d;d.name=n;d.mt={};for(const k in d.mel)d.mt[k]=line(d.mel[k]);
  d.secs=d.form.map(([id,c,sc,o={}])=>({id,sc:SCALES[sc||d.sc],ch:c.split(" ").map(n=>({n,t:chordOf(n)})),e:o.e||0,g:dB(o.db||0),/* only played when the fight asks for it; up: the whole part so many half steps higher */only:!!o.only,up:o.up||0,sd:o.sd||d.sd,cut:o.cut?o.cut.split(" ").map(q=>q.split("-").map(p=>{const[b,i]=p.split(".");return b*d.bar+ +(i||0)})):[]}));
  for(const L of d.L){if(L.pat){L.pc={};const P=Array.isArray(L.pat)?{"*":L.pat}:L.pat;for(const s in P)for(const k of s)L.pc[k]=[].concat(P[s]).map(p=>p.replace(/\|/g,""))}
    if(L.k==="mel"){L.sq={};for(const s in L.m)for(const k of s)L.sq[k]=L.m[s].split(" ").flatMap(p=>{const[q,x]=p.split("*");return Array.from({length:+x||1},()=>d.mt[q]).flat()})}}}}
const nearest=(l,m)=>{let r=l[0];for(const x of l)if(Math.abs(x-m)<Math.abs(r-m))r=x;return r};
const degree=(sc,g)=>{const n=sc.length,o=Math.floor((g-1)/n);return sc[g-1-o*n]+12*o};
/* every buffer a song can ask for, and the recordings they are made of */
function needs(d){if(d.need)return d.need;const l=new Set(),add=(i,ms)=>{const I=D.INST[i];if(!I)return;if(I.cyc)for(const c of I.cyc)if(c!==i)add2(c,ms);add2(i,ms);for(const x of[I.soft,I.mute])if(x)add2(x,ms)},add2=(i,ms)=>{const R=D.INST[i].roots;for(const r of ms&&!D.INST[i].rr?new Set(ms.map(m=>nearest(R,m))):R)l.add(i+"@"+r)};
  const span=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
  for(const L of d.L)for(const i of[].concat(L.i)){let ms=null;
    if(L.k==="mel"){ms=[];for(const S of d.secs)for(const n of L.sq[S.id]||[])if(n.g)for(const[g,sh]of n.g)for(const c of L.tr?S.ch:[{t:[0]}]){const m=d.root+S.up+12*L.oct+degree(S.sc,g)+sh+c.t[0];ms.push(m,m+2)}}
    else if(L.k==="arp")ms=span(L.lo,L.lo+26);else if(L.k==="pad")ms=span(L.lo,L.hi);else if(L.k==="bass")ms=span(33,57);else if(L.k==="run")ms=span(d.root+12,d.root+40);
    add(i,ms)}
  return d.need=[...l]}
const pieces2=d=>[...new Set(needs(d).flatMap(k=>D.INST[k.split("@")[0]].use||[]))];
/* small movements of pitch, in cents: a press after the pluck, a slide into the note from below or above */
const curve=(n,f)=>Float32Array.from({length:n},(_,i)=>f(i/(n-1))),PRESS=curve(80,u=>22*Math.sin(Math.PI*2*5.4*u*1.3)*Math.sin(Math.PI*u)),/* balance of the instruments in dB, measured layer by layer */
  TRIM={fish:9,mid:3.5,rim:8,rings:6,shake:6,tom:7,war:-.5,bells:-2,needle:5,horn:.5,hulusi:-2,gongS:6,clap:8,cym:4,stone:3.5,zheng:2,pipa:2,xiao:-4.5,erhu:-1},BLOWN={dizi:1,xiao:1,suona:1,erhu:1,horn:1,hulusi:1},PLUCKED={zheng:1,pipa:1,stone:1,bells:1,needle:1};
const GAIN={};for(const k in TRIM)GAIN[k]=dB(TRIM[k]);
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a||1),0,1);return x*x*(3-2*x)};

class Track{
  constructor(M,name,t0,seed,from){
    const d=this.d=TRACKS[name];while(from&&d.secs[from%d.secs.length].only)from++;
    Object.assign(this,{M,name,t:t0,i:0,b:0,n:from||0,I:0,R:D.rng(seed||1),live:new Set(),dead:false,pass:0,thin:false,last:{}});
    /* gate: everything stops for the breath before a blow (cut), only layers with thru go on */
    this.lev=M.gain(1,M.music);this.lew=M.gain(1,M.wet);this.out=M.gain(0,this.lev);this.wet=M.gain(0,this.lew);this.gate=M.gain(1,this.out);
    this.L=d.L.map(L=>{const to=L.thru?this.out:this.gate,g=M.gain(0),s=M.gain(L.rev===undefined?(L.k==="pad"?.35:L.k==="perc"||L.k==="bass"?.12:L.k==="amb"?0:.28):L.rev,this.wet);
      if(L.pan){const p=M.ctx.createStereoPanner();p.pan.value=L.pan;g.connect(p);p.connect(to);g.connect(s)}else{g.connect(to);g.connect(s)}
      return{d:L,g,s,on:0,lv:dB(L.db+(d.g||0)),pi:0,ii:0,seq:null,prev:null}});
    this.section();
  }
  /* follow the fight. now is passed in, so an offline render can write the same automation. A section may ask for more or less of the orchestra (e). thin: the hero is nearly dead */
  mix(I,now,tau=.7){this.I=I;const E=I+(I<.2?Math.min(0,this.sec.e):this.sec.e);for(const L of this.L){const r=L.d.r;let v=r?smooth(r[0],r[1],E)*(r[2]!==undefined?1-smooth(r[2],r[3],E):1):1;if(this.thin&&!L.stays)v=0;if(Math.abs(v-L.on)>.004||tau<.1){L.g.gain.setTargetAtTime(v*L.lv,now,this.thin?.25:v>L.on?tau*.6:tau*1.8);L.on=v}}}
  fade(v,now,tau){for(const n of[this.out,this.wet]){n.gain.cancelScheduledValues(now);n.gain.setTargetAtTime(v,now,tau)}}
  section(){
    const S=this.sec=this.d.secs[this.n%this.d.secs.length];this.b=0;this.root=this.d.root+S.up;/* how loud this part is meant to be */
    for(const n of[this.lev,this.lew])n.gain.setTargetAtTime(S.g,this.t-.01,.03);
    for(const L of this.L){const q=L.d;L.play=(!q.s||q.s.includes(S.id))&&(q.p===undefined||this.pass===0||this.R()<q.p);L.pc=q.pc&&(q.pc[S.id]||q.pc["*"]);if(L.pc)L.pi=Math.floor(this.R()*L.pc.length);else if(q.pc)L.play=false;
      if(q.k==="mel"){L.seq=L.play&&q.sq[S.id]||null;L.at=0;L.nx=0;if(L.seq){L.ii=(L.ii+1)%q.i.length;L.in=q.i[this.pass?L.ii:0]}}}
    /* the few that go on when everything else falls away: marked low, and at least one voice that sings */
    let one=null;for(const L of this.L){L.stays=!!L.d.low;if(L.seq&&(!one||L.d.low&&!one.d.low||!L.d.low===!one.d.low&&L.lv>one.lv))one=L}if(one)one.stays=true;
  }
  chord(b){const S=this.sec;return S.ch[b%S.ch.length].t}
  same(a,b){const p=this.sec.ch[a],q=this.sec.ch[b];return!!p&&!!q&&p.n===q.n}
  ladder(lo,n){const pcs=this.ch.map(c=>(this.root+c)%12),o=[];for(let m=lo;o.length<n&&m<lo+48;m++)if(pcs.includes(m%12))o.push(m);return o}
  /* smooth voice leading: least movement, all chord tones, no mud at the bottom */
  voices(L){
    const q=L.d,c=this.ladder(q.lo,20).filter(m=>m<=q.hi),n=Math.min(q.n,c.length),want=new Set(c.map(m=>m%12)).size;let best=null,bs=1e9;
    const walk=(s,k)=>{if(k.length===n){let v=(want-new Set(k.map(m=>m%12)).size)*7;for(let i=1;i<n;i++){const iv=k[i]-k[i-1];if(iv<3)v+=5;if(iv<4&&k[i-1]<55)v+=4;if(iv>9)v+=2}if(L.prev)for(let i=0;i<n;i++)v+=Math.abs(k[i]-(L.prev[i]??k[i]));else v+=Math.abs(k[0]-q.lo-3)*.5;if(v<bs){bs=v;best=k.slice()}return}for(let i=s;i<c.length;i++){k.push(c[i]);walk(i+1,k);k.pop()}};
    walk(0,[]);return L.prev=best||[]}
  step(){
    const d=this.d,i=this.i,S=this.sec,sd=S.sd,bl=d.bar*sd,ss=this.b*d.bar+i;
    if(i===0){this.ch=this.chord(this.b);this.fb=this.ask?this.b:-1;this.ask=false;if(this.b===0&&this.n)for(const L of this.L)if(L.pc&&this.R()<.6)L.pi=Math.floor(this.R()*L.pc.length)}
    const t=this.t+(d.sw&&i%2?d.sw*sd:0),acc=d.acc?d.acc.includes(i):i%d.beat===0;let shut=false;
    for(const[a,z]of S.cut){if(ss===a){const g=this.gate.gain;g.setTargetAtTime(0,this.t,.018);g.setTargetAtTime(1,this.t+(z-a)*sd-.004,.002)}if(ss>=a&&ss<z)shut=true}
    for(const L of this.L){const q=L.d;if(!L.play||(L.on<.012&&q.k!=="mel"))continue;const h=(this.R()-.5)*.009+(q.late||0),v=.88+this.R()*.2;if(shut&&!q.thru&&q.k!=="mel")continue;
      switch(q.k){
        case"amb":if(!L.run){L.run=true;this.note(L,q.i,60,t,1e4,1,3)}break;
        case"drone":if(i===0&&this.b%4===0){const left=Math.min(4,S.ch.length-this.b),c=q.i==="drone"?36:q.lo;this.note(L,q.i,c+(((this.root-c)%12)+12)%12,t,left*bl,1,1.6,1.3);if(!q.one)this.note(L,q.i,c+(((this.root+7-c)%12)+12)%12,t,left*bl,.45,2.2,1.3)}break;
        case"pad":if(i===0&&(this.b===0||!this.same(this.b,this.b-1))){let k=1;while(this.same(this.b,this.b+k))k++;for(const m of this.voices(L))this.note(L,q.i,m,t+(this.R()*.03),k*bl,1/Math.sqrt(q.n),q.a,q.z)}break;
        case"arp":{const p=L.pc[L.pi%L.pc.length],c=p[ss%p.length];if(c!=="."){const l=this.ladder(q.lo,6);if(l[+c]!==undefined)this.note(L,q.i,l[+c],t+h,q.len||3,(acc?1:.72)*v)}break}
        case"bass":{const p=L.pc[L.pi%L.pc.length],c=p[ss%p.length];if(c!=="."){const lo=c.toLowerCase(),r=33+(((this.root+this.ch[0]-33)%12)+12)%12,m=lo==="f"?r+7:lo==="o"?r+12:lo==="b"?r-1:r;this.note(L,q.i,m,t+h*.5,1,(c==="R"?1:.74)*v)}break}
        /* a sweep over the strings that leads into the next section */
        case"run":if(this.b===S.ch.length-1&&i===d.bar-1){const n=8,u=d.beat*sd/n*.5+.02,g0=1+Math.floor(this.R()*3);for(let k=0;k<n;k++)this.note(L,q.i,this.root+12+degree(S.sc,g0+k),t+sd-(n-k)*u*(1.25-.25*k/n),.5,.4+.6*k/n,undefined,undefined,true)}break;
        /* a roll or a breath that swells into the first beat of the next section: pk seconds after its start it is loudest */
        case"lead":{const I=D.INST[q.i];if(ss===S.ch.length*d.bar-Math.min(S.ch.length*d.bar,Math.ceil(I.pk/sd)))this.note(L,q.i,I.roots[0],Math.max(t,this.t+(S.ch.length*d.bar-ss)*sd-I.pk),I.pk+.05,1);break}
        case"perc":{const last=q.fill&&(this.b===S.ch.length-1||this.fb===this.b),p=last?q.fill:L.pc[L.pi%L.pc.length],c=p[(last?i:ss)%p.length];if(c==="."||c==="|")break;const m=q.i==="gongB"?36+(this.root-36)%12:60;
          /* r: a small roll, f: the stroke with a shorter one in front */
          if(c==="r"){for(let k=0;k<3;k++)this.note(L,q.i,m,t+h*.4+k*sd/3,9,(.3+.1*k)*v)}else if(c==="f"){this.note(L,q.i,m,t-.028,9,.35*v);this.note(L,q.i,m,t+h*.4,9,.95*v)}else this.note(L,q.i,m,t+h*.6,9,Math.pow(+c/9,1.4)*v);break}
        case"mel":while(L.seq&&L.nx===ss){if(L.at>=L.seq.length)L.at=0;const n=L.seq[L.at++];L.nx+=n.l;if(n.g===null||L.on<.012||shut&&!q.thru)continue;const du=n.l*sd,o=n.o,tt=t+h+(q.off||0)*sd,I=D.INST[L.in],I2=I.cyc?I.cyc[(L.at-1)%I.cyc.length]:L.in,lute=I.kind==="p"||PLUCKED[L.in],w=v*(o.includes("*")?1.28:o.includes("(")?.5:acc?1:.86);
          n.g.forEach(([g,sh],k)=>{const m=this.root+12*q.oct+degree(S.sc,g)+sh+(q.tr?this.ch[0]:0),up=degree(S.sc,g+1)-degree(S.sc,g),a=tt+k*.013,z=o.includes("'")?du*.45:du*(lute?1:.98);
            if(o.includes("%"))this.note(L,I.mute||L.in,m,a,.07,w*.8,undefined,undefined,true);
            else if(o.includes("(")&&I.soft)this.note(L,I.soft,m,a,z,w*1.5,undefined,undefined,true);
            else if(o.includes("^")||(q.orn!==0&&du>.8&&!o&&this.R()<.12&&!sh&&!k)){this.note(L,I2,m-sh+up,a,.07,.55*w,.02,.05,true);this.note(L,I2,m,a+.075,z,w,undefined,undefined,true)}
            else if(o.includes("~")&&(I.trem||L.in==="pipa")){const u=Math.max(.058,Math.min(.075,sd/Math.max(1,Math.round(sd/.066)))),k=Math.max(2,Math.floor(du*.9/u));for(let z=0;z<k;z++)this.note(L,I2,m,a+z*u+(this.R()-.5)*.005,u*1.2,w*(z?.4+.45*Math.sin(Math.PI*(z+1)/(k+1)):.95),undefined,undefined,true)}
            else this.note(L,I2,m+(q.det||0)/100,a+(this.R()<.15?.01:0),z,w,undefined,undefined,true,o.includes("/")?-up*100:0,o.includes("\\"))})}break;
      }}
    this.t+=sd;if(++this.i>=d.bar){this.i=0;this.b++;
      /* the fight asked for a section (go): it enters when the running four bars are over */
      if(this.go&&(this.quick||this.b%4===0||this.b>=S.ch.length)){this.quick=false;const c=d.secs.length,k=d.secs.findIndex(q=>q.id===this.go);this.go=null;if(k>=0){this.n+=((k-this.n)%c+c)%c;this.section();return}}
      if(this.b>=S.ch.length){if(this.stay&&this.stay===S.id){this.section();return}do{this.n++;if(this.n%d.secs.length===0){this.pass++;if(d.loop)this.n+=d.loop}}while(this.sec!==d.secs[this.n%d.secs.length]&&d.secs[this.n%d.secs.length].only);
      this.section()}}
  }
  note(L,inst,m,t,dur,vel,a,z,mel,from,fall){
    const I=D.INST[inst];if(I.rr){if(vel<.42&&I.soft)return this.note(L,I.soft,m,t,dur,vel*1.7,a,z,mel);let k=Math.floor(this.R()*I.roots.length);if(k===this.last[inst])k=(k+1)%I.roots.length;this.last[inst]=k;m=I.roots[k]}
    const r=nearest(I.roots,m),b=get(inst+"@"+r);if(!b)return;
    const c=this.M.ctx,s=c.createBufferSource(),g=c.createGain(),blown=I.kind==="b"||BLOWN[inst],lute=I.kind==="p"||PLUCKED[inst];s.buffer=b;vel*=GAIN[inst]||(GAIN[inst]=dB(I.trim||0));const step=I.rr||I.roots.length===1&&m===60;s.playbackRate.value=step?.985+this.R()*.03:Math.pow(2,(m-r)/12);s.connect(g);g.connect(L.g);
    t=Math.max(t,c.currentTime);let end;
    if(mel&&s.detune){if(from){s.detune.setValueAtTime(from,t);s.detune.setValueAtTime(from,t+(lute?.07:.03));s.detune.linearRampToValueAtTime(0,t+(lute?.16:.13))}else if(I.press&&dur>.6&&!fall)s.detune.setValueCurveAtTime(PRESS,t+.16,Math.min(1.3,dur*.8));
      if(fall){s.detune.setValueAtTime(0,t+dur*(lute?.25:.62));s.detune.linearRampToValueAtTime(lute?-200:-380,t+dur*(lute?.8:1))}}
    if(I.loop){s.loop=true;a=a??.14;z=z??.25;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+Math.min(a,dur*.7));if(dur<9e3){g.gain.setTargetAtTime(0,t+Math.max(dur,a*.7),z*.45);end=t+dur+z*3.2}s.start(t,this.R()*b.duration*.9)}
    else{if(blown&&a){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+a)}else g.gain.setValueAtTime(vel,t);if(blown&&dur<8){g.gain.setTargetAtTime(0,t+dur*.97,(z||.22)*.4);end=t+dur+(z||.22)*3}else if(mel&&lute){const q=I.ring||(inst==="zheng"?1.6:1.05),u=I.damp||(inst==="zheng"?.22:.05);g.gain.setTargetAtTime(0,t+dur*q+.02,u);end=t+dur*q+u*7}s.start(t)}
    if(end)s.stop(end);
    this.live.add(s);s.onended=()=>{this.live.delete(s);g.disconnect()};
  }
  run(until){let k=0;while(this.t<until&&k++<4000)this.step()}
  /* after a stall (tab asleep, slow load) jump to now instead of firing a burst of late notes */
  sync(now){if(this.t<now-.05)this.t=now+.06}
  dispose(){if(this.dead)return;this.dead=true;for(const s of this.live){try{s.stop()}catch(x){}}this.live.clear();for(const L of this.L){L.g.disconnect();L.s.disconnect()}this.gate.disconnect();this.lev.disconnect();this.lew.disconnect();this.out.disconnect();this.wet.disconnect()}
}

/* ===================================================== 4 live engine ===================================================== */
let ctx=null,mx=null,cur=null,old=[],want=null,I=0,goal=0,timer=0,gone=false;const place={};
const AHEAD=.55,running=()=>ctx&&ctx.state==="running";
function unlock(){
  if(gone)return;
  try{
    if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A){gone=true;return}ctx=new A({latencyHint:"interactive"});mx=mixer(ctx);A9.volume();timer=setInterval(pump,60);fill()}
    if(ctx.state!=="running"&&!document.hidden)ctx.resume().catch(()=>{});
  }catch(x){gone=true;NB.fail(x,"audio start")}
}
function pump(){
  if(!running())return;
  try{
    const now=ctx.currentTime;
    if(want&&(!cur||cur.name!==want)){
      const d=TRACKS[want];d.use=d.use||pieces2(d);if(needs(d).every(k=>bank.has(k))){forget(d);
        /* a king: the music breaks off, a breath of nothing, one stroke on the greatest drum, and then his own piece */
        const boss=/^boss/.test(want),calm=/^(over|title|rest)$/.test(want);if(cur){place[cur.name]=cur.n+1;cur.fade(0,now,boss?.07:.9);old.push({t:cur,at:now+(boss?1.2:5)})}
        if(boss){play("war",60,{db:-16,at:.85,pri:5,rev:3});play("gongB",60,{db:-22,at:.87,pri:4,rev:3})}
        cur=new Track(mx,want,now+(boss?1.8:calm?.9:.25),(Math.random()*1e9)|0,/^region/.test(want)?place[want]:0);cur.since=now;cur.fade(1,now,boss?.1:calm?.3:.9);cur.mix(I,now,.02)}
      else summon(d)}
    else if(!want&&cur){cur.fade(0,now,.6);old.push({t:cur,at:now+4});cur=null}
    /* the piece of the king of this kingdom is made ready while the road goes on */
    if(cur&&cur.name===want&&/^region/.test(want)&&now>cur.since+14){const q=TRACKS["boss"+want.slice(6)];if(q&&!recent.includes(q)){q.use=q.use||pieces2(q);if(needs(q).every(k=>bank.has(k)))forget(q);else summon(q)}}
    const to=Math.min(1,goal+(PLAY[state]&&goal>.2?heat*.013:0));I+=(to-I)*(to>I?.09:.025);
    if(cur){cur.sync(now);cur.thin=low&&!ducked;cur.mix(I,now);cur.run(now+AHEAD)}
    for(let i=old.length-1;i>=0;i--)if(now>old[i].at){old[i].t.dispose();old.splice(i,1)}
  }catch(x){NB.fail(x,"audio music")}
}
/* ---- effects ---- */
const voices=[],lastAt={},lastV={},bags={},tired={};const MAXV=30;
/* takes come out of a bag: all of them once before one returns, and never the same twice in a row */
const take=(n,k)=>{if(k<2)return 0;let b=bags[n];if(!b||!b.length){b=bags[n]=Array.from({length:k},(_,i)=>i);for(let i=k-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}}const i=b.length-1;if(b[i]!==lastV[n])return b.pop();if(i)return b.splice(i-1,1)[0];bags[n]=null;return take(n,k)};
/* a free seat, or the seat of the least important voice */
function seat(pri,now){for(let i=voices.length-1;i>=0;i--)if(voices[i].end<now)voices.splice(i,1);if(voices.length<MAXV)return true;
  let w=null;for(const x of voices)if(!w||x.pri<w.pri||(x.pri===w.pri&&x.end<w.end))w=x;if(w.pri>pri)return false;w.g.gain.cancelScheduledValues(now);w.g.gain.setTargetAtTime(0,now,.008);try{w.s.stop(now+.05)}catch(x){}voices.splice(voices.indexOf(w),1);return true}
/* the music steps back to v, for sec, and returns within rel */
function dip(v,sec,rel,a=.03){const n=ctx.currentTime,p=mx.mDuck.gain;if(n<kingTo)return;duckAt=n;p.cancelScheduledValues(n);p.setTargetAtTime(duckTo()*v,n,a);p.setTargetAtTime(duckTo(),n+sec,rel)}
const FALL={hit:"imp_steel",slash:"swing",cast:"castDone",die:"foeDie",death:"foeDie",boss:"bossSlam",ui:"uiClick",fire:"fire",ice:"frost",frost:"frost",arrow:"bow",bell:"gong",coin:"coin",heal:"heal",drum:"drum",horn:"bossRoar",roar:"bossRoar",jar:"propBreak",web:"rope",silk:"rope",wind:"gust",wing:"gust",water:"splash",poison:"venom",stone:"land",step:"land"};
const ALIAS={tollFull:"gourdFull",eat:"munch",block:"shieldBlock"};
const resolve=n=>{if(ALIAS[n])return ALIAS[n];if(D.SFX[n])return n;const l=String(n).toLowerCase();for(const k in FALL)if(l.includes(k))return FALL[k];return"foeHit"};
const STAND={cymbalClash:"shieldBlock",cymbalShut:"shieldBlock",warDrum:"slam",sackWind:"gust",bullCharge:"growl",hammerSpin:"foeSwing",freezeOver:"frost"};
const STEP=[0,2,4,7,9,12,14,16,19];
const relX=x=>x===undefined||x===null?0:x-(NB.hero?NB.hero.x:0);
function sfx(name,o={}){
  if(!running()||NB.save.options.sfx<=0)return null;
  const n=resolve(name),known=!!D.SFX[name]||!!ALIAS[name],d=D.SFX[n],now=ctx.currentTime;
  if(!o.free&&now-(lastAt[n]??-9)<d.gap)return null;
  let v=o.take??take(n,d.n);if(d.own&&!bank.has(n+"#"+v)){v=-1;for(let i=0;i<d.n;i++)if(bank.has(n+"#"+i))v=i;if(v<0)return null}
  const b=get(n+"#"+v,!d.own&&!d.soft&&(d.dur<1.5&&!STAND[n]||d.pri>3&&!STAND[n]));if(!b){const s=STAND[n];return s&&D.SFX[s]&&get(s+"#0")?sfx(s,Object.assign({},o,{vol:(o.vol??1)*.5})):null}
  if(d.pri<2&&!d.ui&&voices.length>21)return null;if(!seat(d.pri,now))return null;
  /* what comes back again and again grows quieter, and small things step back while a great blow speaks */
  let ease=1;if(d.pri<3&&!d.ui&&!d.steady){const q=tired[n]||(tired[n]={k:0,t:now});q.k=Math.max(0,q.k-(now-q.t)*1.1);q.t=now;ease=Math.max(.5,1/(1+.2*q.k));q.k++}if(d.pri<2&&!d.ui&&now<leadTo)ease*=.55;
  lastAt[n]=now;lastV[n]=v;
  const s=ctx.createBufferSource(),g=ctx.createGain(),x=relX(o.x),pan=clamp(x/13,-.75,.75);
  let rate=(o.pitch||1)*(o.step===undefined?1:Math.pow(2,STEP[clamp(Math.round(o.step),0,8)]/12))*(d.ui||d.tuned?1:.96+Math.random()*.08);if(d.tuned&&cur)rate*=Math.pow(2,((((cur.root-50)%12)+18)%12-6)/12);
  s.buffer=b;s.playbackRate.value=clamp(rate,.25,4);
  g.gain.value=dB(d.db+20)*clamp(o.vol??1,0,2)*ease*(known?1:.5)*(d.ui?1:.92+Math.random()*.14)/(1+Math.max(0,Math.abs(x)-9)*.05);
  s.connect(g);let e=g;if(Math.abs(pan)>.05){e=ctx.createStereoPanner();e.pan.value=pan;g.connect(e)}e.connect(o.great?mx.hit:d.pri<3&&!d.ui?mx.small:mx.sfx);const w=mx.send[d.rev];if(w)e.connect(w);
  const at=o.at>0?now+Math.min(o.at,1.2):now;s.start(at);const V={s,g,pri:d.pri,at,end:at+b.duration/rate,n};voices.push(V);s.onended=()=>{e.disconnect();g.disconnect()};
  /* the music makes room: a blink for a critical blow, a breath for the great moments */
  if(n==="sackWind")breath=V;
  if(d.pri>=4&&(o.vol??1)>.6){const c=n.startsWith("crit_");if(!c)dip(.52,.45,.35);else if(now-duckAt>.5)dip(.74,.12,.14,.012)}
  return V;
}
/* the breath before a great blow: everything falls silent for `sec`, only sounds with great:true go on */
let gateTo=-9;
function breathe(sec){const n=ctx.currentTime,g=mx.gate.gain;if(n<gateTo)return;gateTo=n+sec;g.cancelScheduledValues(n);g.setTargetAtTime(.02,n,.006);g.setTargetAtTime(1,n+sec,.012)}
/* what a hero's ability plays on top of its own blow stays under that blow, so the step from light to heavy to final is always heard */
const CAP=[-34,-32.5,-30.5,-27,-24.5,-23,-21];
function under(name,o){const w=NB.fx&&NB.fx.leash?NB.fx.leash():-1;if(w<0)return o;const d=D.SFX[resolve(name)];if(!d||d.ui||d.lead||d.pri>4)return o;const m=dB(CAP[w]-d.db);return(o.vol??1)<=m?o:Object.assign({},o,{vol:m})}
/* seconds until the next eighth of the running music (0 without music) */
function grid(){if(!cur||!ctx)return 0;const sd=cur.sec.sd,e=sd*(cur.d.beat>4||cur.d.beat%3?2:1),now=ctx.currentTime;let t=cur.t+(cur.d.bar-cur.i)*sd;t-=Math.floor((t-now-.02)/e)*e;return t-now}
/* ---- pause: the music steps back behind a door ---- */
let ducked=false,low=false,duckAt=-9,kingTo=-9,breath=null;const duckTo=()=>ducked?.5:1;
function duck(on,lo){if(!mx||(on===ducked&&lo===low))return;ducked=on;low=lo;const t=ctx.currentTime;mx.mDuck.gain.cancelScheduledValues(t);mx.mDuck.gain.setTargetAtTime(duckTo(),t,.12);mx.wet.gain.setTargetAtTime(on?.35:1,t,.12);mx.mLP.frequency.setTargetAtTime(on?900:lo?6500:19000,t,.12)}
/* ---- hero cast loop ---- */
let loop=null;const FAM={ember:"cl_fire",glass:"cl_ice",rime:"cl_ice",radiant:"cl_holy",spirit:"cl_holy",hollow:"cl_dark",venom:"cl_dark"};
function loopStart(c){
  loopStop(.03);if(!running())return;const b=get((FAM[c.school]||"cl_wind")+"@60",true),t=ctx.currentTime,s=ctx.createBufferSource(),g=ctx.createGain(),du=c.dur||1;
  s.buffer=b;s.loop=true;s.playbackRate.setValueAtTime(.92,t);s.playbackRate.linearRampToValueAtTime(c.channel?1:1.14,t+du);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(dB(-13)*(c.channel?.8:.6),t+.09);if(!c.channel)g.gain.linearRampToValueAtTime(dB(-10),t+Math.max(.1,du));
  s.connect(g);g.connect(mx.sfx);g.connect(mx.send[2]);s.start(t,Math.random()*1.5);s.onended=()=>g.disconnect();s.stop(t+20);loop={s,g,c};
}
function loopStop(tau=.05){const l=loop;if(!l)return;loop=null;const t=ctx.currentTime;try{const v=l.g.gain.value;l.g.gain.cancelScheduledValues(t);l.g.gain.setValueAtTime(v,t);l.g.gain.setTargetAtTime(0,t,tau);l.s.stop(t+tau*8)}catch(x){}}

/* ---- the fight as music. Every blow of a string that lands plays a note of the running music's own scale, on the instrument of the hero, higher each time;
   the finisher comes home to the root with the percussion of the opera. A rarer order ends richer, and one that repeats itself ends plain ---- */
/* one note of the orchestra as an effect: i instrument, m midi note, db loudness, len seconds until it is stopped */
const REAL={zheng:"zh",pipa:"lut",suona:"sho",horn:"lab",dizi:"flu",big:"da",war:"wdr",mid:"das",tom:"tan",clap:"clp",rim:"tik",fish:"muH",cym:"bo",gongS:"luo",gongB:"gng",rings:"xin"};
function play(i,m,o={}){
  if(!running()||NB.save.options.sfx<=0)return null;const I=D.INST[i];let r=I.roots[0];for(const x of I.roots)if(Math.abs(x-m)<Math.abs(r-m))r=x;
  let b=bank.get(i+"@"+r);const now=ctx.currentTime,N=REAL[i],R=N&&D.INST[N];
  if(R){let q=null;if(R.rr){const k=R.roots.filter(x=>bank.has(N+"@"+x));if(k.length)q=k[Math.floor(Math.random()*k.length)]}else for(const x of R.roots)if(Math.abs(x-m)<5&&(q===null||Math.abs(x-m)<Math.abs(q-m))&&bank.has(N+"@"+x))q=x;if(q!==null){r=R.rr?60:q;b=bank.get(N+"@"+q)}}
  if(!b||!seat(o.pri??2,now))return null;
  const s=ctx.createBufferSource(),g=ctx.createGain(),at=now+Math.max(0,o.at||0),rate=I.roots.length===1&&m===60?(o.pitch||1)*(.985+Math.random()*.03):Math.pow(2,(m-r)/12),v=dB((o.db??-26)+20)*(at<leadTo&&(o.pri??2)<2?.55:1);
  s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;s.connect(g);let e=g;const pan=clamp(relX(o.x)/13,-.6,.6)+(o.pan||0);if(Math.abs(pan)>.05){e=ctx.createStereoPanner();e.pan.value=pan;g.connect(e)}
  e.connect((o.pri??2)<3?mx.small:mx.sfx);const w=mx.send[o.rev??2];if(w)e.connect(w);s.start(at);let end=at+Math.min(.7,b.duration/rate);
  if(o.len){end=at+o.len+.45;g.gain.setValueAtTime(v,at);g.gain.setTargetAtTime(0,at+o.len,.09);s.stop(end)}
  const V={s,g,pri:o.pri??2,at,end,n:"@"+i};voices.push(V);s.onended=()=>{e.disconnect();g.disconnect()};return V}
/* the voice of the hero: instrument, octave, correction in dB, length of a blown note */
const VOX={/* thirteen heroes, thirteen instruments */warrior:["stac",0,1.5],paladin:["bells",0,0],rogue:["needle",1,0],monk:["pipa",1,0],mage:["dizi",1,-8.5,.13],priest:["stone",1,0],hunter:["horn",1,-7,.18],warlock:["erhu",0,-8.5,.12],deathknight:["ruan",0,2],demonhunter:["zheng",1,0],druid:["hulusi",0,-8.5,.13],shaman:["xiao",1,-7.5,.14],evoker:["suona",0,-9,.12]};
const FIVE=new Map(),five=sc=>{if(sc.length===5)return sc;let f=FIVE.get(sc);if(!f)FIVE.set(sc,f=sc[3]===6?SCALES.gong:[0,2,3,4,6].map(i=>sc[i]));return f};
/* key, five notes of its scale, and the small step of the running part (between a tenth and a sixth of a second) */
const tune=()=>{if(!cur)return{r:50,sc:SCALES.yu,e:.106};let e=cur.sec.sd;while(e>.165)e/=2;return{r:cur.root,sc:five(cur.sec.sc),e}};
const tone=(g,db,o={})=>{const h=NB.hero,q=VOX[h&&h.cls]||VOX.monk,k=tune();return play(o.i||q[0],k.r+12*(q[1]+(o.oct||0))+degree(k.sc,g),Object.assign({db:db-1.5+(o.i?0:q[2]),len:(!o.i&&q[3]||.2)*(o.long||1)},o))};
/* never the same choice twice in a row */
const was={},turn=(l,k)=>{let i=Math.floor(Math.random()*l.length);if(l.length>1&&i===was[k])i=(i+1)%l.length;was[k]=i;return l[i]};
/* strokes of the opera, one sign per sixteenth: d rim, t small drum, k clapper, m hall drum, r rings, w wooden fish, c small gong, q cymbals, B great drum, C all together */
const STROKE={d:[["rim",-4]],t:[["tom",-1]],k:[["clap",-2]],m:[["mid",0]],r:[["rings",-2]],w:[["fish",-1]],c:[["gongS",-1]],q:[["cym",-3]],B:[["big",2]],C:[["big",1],["gongS",0]]};
let tail=[];const hushTail=()=>{const n=ctx.currentTime;for(const v of tail)if(v.at>n+.02){v.end=0;try{v.s.stop(0)}catch(x){}}tail=[]};
/* the small sounds duck for a moment under a great blow, so the blow stands alone */
const press=()=>{const n=ctx.currentTime,p=mx.small.gain;p.cancelScheduledValues(n);p.setTargetAtTime(.25,n,.005);p.setTargetAtTime(1,n+.3,.16)};
const keep=v=>{if(v)tail.push(v);return v};
/* with a hero of his own matter the small strokes are his: five of them, k? in audio-heroes.js */
const OWN={d:"d",t:"t",k:"k",m:"t",r:"c",w:"d",c:"c",B:"B"},LEVEL={d:-2,t:0,k:-2,c:-1,B:1};
/* every named move keeps one rhythm for ever, read from its letters: light = dry strokes, heavy = low ones, a skill in front = the ringing one */
const RHY={},rhythm=(key,id)=>RHY[id]||(RHY[id]=(()=>{let h=D.hash(id),s="";const bit=()=>{h=h*1103515245+12345>>>0;return h>>>16&1};for(let i=0;i<key.length;i++){const c=key[i];s+=c==="L"?bit()?"k":"d":c==="H"?bit()?"t":"tt":"c";if(i<key.length-1&&(c==="H"||bit()))s+="."}return s+(key.length>2?bit()?".c":"c":"")})());
function luogu(p,db,at,x,pri=2){if(pri<3&&voices.length>19)return;const e=tune().e,mineK=cast&&bank.has("kB_"+cast+"#1");for(let i=0;i<p.length;i++){const q=mineK&&OWN[p[i]];if(q){keep(sfx("k"+q+"_"+cast,{x,at:at+i*e,free:1,vol:dB(db+25.5+LEVEL[q]),pitch:p[i]==="m"?.8:p[i]==="w"?1.2:1}));if(p[i]!=="B")continue}const l=STROKE[p[i]];if(l)for(const[n,a]of l){if(n==="gongS"&&pri<3){const t=ctx.currentTime+at+i*e;if(t-gongAt<2.4)continue;gongAt=t}keep(play(n,60,{db:db-1.5+a+(p[i]===p[i-1]?-1.5:0),at:at+i*e,x,pri,rev:1}))}}}
const RUNS=[[1,2,3,5],[1,3,4,5],[2,3,5,6],[1,3,2,5],[3,4,5,7],[1,2,4,5],[3,2,4,6],[2,4,3,5]],
  END1=["c","kt","q","t.t","r","m..t"],END2=["C","q.c","B..c","C..t","k.q","m.c"],TAIL2=["..t.t","...c","..d.dt","..k.t.c","...tt.c"],TAIL3=["..tt.c.q","..q.c.tC","..k.kc.C","..t.tq.c"],TAIL4=["..ttc.tttcC","..q.c.q.c.C","..tttt.c.qC","..k.tk.t.cC"];
const song={run:RUNS[0],lift:0,last:"",end:-9,at:-9,g:1,forms:[]};let heat=0,leadTo=-9,gongAt=-9,richAt=-9;
const FULL=f=>f.kind!=="move"||f.w>3||f.key.length>3||f.key.length>2&&f.key.endsWith("H");
function swingSong(e){const n=ctx.currentTime,f={ab:e.ab,key:e.key,kind:e.kind,w:e.w||1,n:e.n||0,sung:false,t:n};f.full=FULL(f);
  if(e.kind==="move"&&e.key.length===1||n-song.at>2.2){song.run=turn(RUNS,"run");if(n-song.end>1.9)song.lift=0}
  song.at=n;song.forms.push(f);if(song.forms.length>6)song.forms.shift();
  /* two or three small strokes lead into a finisher */
  const w=Math.max(.08,e.wind||.2);if(f.full&&w>.2&&Math.random()<.4){const[i,c]=turn([["rim",2],["clap",2],["tom",3],["fish",3]],"pick");for(let k=c;k>0;k--)keep(play(i,60,{db:-35+2*(c-k),at:w-k*.075,pri:1,rev:0,pitch:1+.04*(c-k)}))}}
/* called with every blow that lands. g: seconds until the blow itself is heard */
function sing(ab,x,w,crit,ch,g=0){
  let f=null;for(const q of song.forms)if(q.ab===ab&&!q.sung)f=q;if(!f)return;f.sung=true;const n=ctx.currentTime;song.at=n;heat=Math.min(24,heat+(f.full?2.4:1)+(crit?1.2:0));
  if(!f.full){const p=f.kind==="move"?f.key.length-1:0,d=song.run[Math.min(3,p)]+song.lift;song.g=d;if(ch<2)tone(d,-29.3+p*.7+(w>2?1:0),{x,at:g,pri:2});if(w>2&&ch<2)tone(d,-32,{oct:-1,i:"zheng",x,at:g});return}
  hushTail();const again=f.key===song.last,linked=n-song.end<2.4&&!again;song.last=f.key;song.end=n;song.lift=linked?song.lift+1:0;
  let r=f.kind==="art"?4:f.kind==="fuse"?(linked&&n-richAt>5?3:2):f.w>3||f.key.length>3?2:1;if(again&&r>1&&r<4)r--;if(r>2)richAt=n;
  const home=song.g>7||r>2?11:6,top=ch>1;
  /* the root, with its octave and fifth when the order was rare. The ladder of criticals leads when it is there */
  tone(home,(top?-30:-27)+.5*r,{x,at:g,long:3.5,pri:3});if(r>2)tone(home-5,-29+.5*r,{long:3,i:"zheng",oct:VOX[NB.hero.cls]&&VOX[NB.hero.cls][1]?-1:0,x,at:g,pri:3});
  if(r>2)tone(home-2,-29,{long:3,x,at:g+.012,i:"stone",pan:.2});
  const u=tune().e,id=NB.hero.cls+f.key+((f.ab&&f.ab.name)||""),fix=l=>l[D.hash(id)%l.length];
  luogu(rhythm(f.key,id),crit?-28.5:-26.5,g+u*.5,x);if(r>2)luogu(fix(END2),-29,g,x);
  if(r===2&&Math.random()<.35)luogu(fix(TAIL2),-32,g+u*3,x);
  if(r===3){[8,9,11,13].forEach((d,i)=>keep(tone(d,-29-i,{at:g+u*(i+1)*.5,x})));luogu(fix(TAIL3),-30.5,g+u*2,x)}
  if(r===4){for(let i=0;i<6;i++)keep(tone([6,7,8,9,10,11][i],-28+i*.4,{i:"zheng",at:g+.03+i*.034,x,pan:-.2}));keep(play("war",60,{db:-20,at:g,pri:3,x}));keep(play("gongB",36+(tune().r-36)%12,{db:-23,at:g+.02,pri:3}));
    luogu(fix(TAIL4),-28,g+3*u,x);turn([[9,8,6,8,11],[13,11,9,8,11],[8,9,11,9,6]],"a4").forEach((d,i)=>keep(tone(d,-26.5,{at:g+u*(4+2*i),long:i>3?4:1.6,pri:3})))}
  /* different finishers without a pause climb; the fourth is answered by the whole orchestra */
  if(cur&&(r>3||ch>2||song.lift>2))cur.ask=true;
  if(song.lift>3){song.lift=0;if(r<4){const l=turn([[6,8,9,11],[11,9,8,11],[8,9,11,13]],"call");l.forEach((d,i)=>keep(tone(d,-28,{i:"suona",oct:0,len:i>2?.45:.13,at:g+u*(3+(i>2?4:i)),pri:3})));luogu("....C.C",-28,g+u*3,x)}}
}
/* a room is won: a phrase in the key and on the instrument of the moment, closed by gong and drum. A king gets the long one */
function cadence(king){
  const low=king?-2:-3.5,P=(a,m,o)=>play(a,m,Object.assign(o,{db:o.db+low})),Tn=(d,db,o)=>tone(d,db+low,o);
  const k=tune(),at=.1+Math.min(.2,grid()),u=king?.2:.16,l=king?turn([[6,8,9,11,9,8,9,11],[11,9,8,6,8,9,13,11],[8,9,11,13,11,9,8,11]],"ck"):turn([[5,6,8,9,11],[8,9,7,8,6],[9,8,6,8,11],[6,8,9,8,11],[11,9,8,9,6],[8,6,5,8,11]],"c"),
    t=king?[0,1,2,4,6,7,8,10]:turn([[0,1,2,3,5],[0,2,3,4,6],[0,1,3,4,6]],"ct"),z=t[t.length-1]*u+at;
  if(!bank.has("zheng@64")||!bank.has("big@60"))return false;hushTail();
  l.forEach((d,i)=>{const e=i===l.length-1,q=at+t[i]*u;Tn(d,e?-19.5:-22,{at:q,long:e?8:2,pri:4});Tn(d,-27.5,{long:3,i:"zheng",at:q+.01,pan:-.2,pri:3});if(king)Tn(d,-25,{i:i&1?"horn":"suona",len:e?1.6:.2,oct:i&1?1:0,at:q,pri:4,pan:.15})});
  const p=king?turn(["B..t.B.t.ttt","C...B.ttB.tt","B.k.B.k.tttt"],"pk"):turn(["B..t.t","t.tB.t","k.kt.t","B.c.tt"],"p"),n=Math.floor((z-at)/u);for(let i=0;i<p.length&&i<n;i++){const s=STROKE[p[i]];if(s)for(const[a,v]of s)P(a,60,{db:-25+v,at:at+i*u,pri:3,rev:1})}
  for(const[a,m,v]of[["big",60,-19],["cym",60,-24],["gongS",60,-23]])P(a,m,{db:v+(king?1.5:0),at:z,pri:4});P("gongB",36+(k.r-36)%12,{db:king?-19:-24,at:z,pri:4});
  for(const[d,o]of[[1,0],[4,0],[6,0],[8,0],[11,0]])Tn(d,-25,{long:9,i:"zheng",oct:o,at:z+.02*d/2,pri:3,rev:3});if(king)luogu("...t.tc.C",-26,z,undefined,3);
  dip(.22,z+.8,.9);return true}
/* a voice of the hero who plays. Not loaded yet: the caller takes the common sound */
const vo=(p,o)=>{const h=NB.hero,n=h&&"v"+p+"_"+h.cls,d=n&&D.SFX[n];if(!d||!bank.has(n+"#"+(d.n-1)))return false;sfx(n,o);return true};
/* a shared name in the matter of the hero: "slam" -> "r_slam_monk". Not rendered yet: asked for now, the common one speaks this time */
const asked=new Set(),mine=n=>{const r=cast&&D.role(n,cast);if(!r)return n;const d=D.SFX[r],l=Array.from({length:d.n},(_,i)=>r+"#"+i);if(l.some(k=>bank.has(k)))return r;if(!asked.has(r)){asked.add(r);urge(l)}return n};
/* his body speaks: never two times close together, an effort only now and then */
const said={at:-9,Effort:-9,Hurt:-9,Low:-9,Ult:-9},PAUSE={Effort:3.4,Hurt:2.6,Low:14,Ult:2};
function speak(k,o={}){const n=ctx.currentTime,at=o.at||0;if(n-said[k]<PAUSE[k]||n+at-said.at<(k==="Effort"?2:.9))return;said[k]=n;said.at=n+at;sfx("y"+k+"_"+cast,o)}
const MATTER={carpguard:"scale",prawnspear:"shell",clam:"shell",matron:"scale",emberape:"fur",firecrow:"feather",furnace:"clay",vixen:"silk",foxfire:"flame",arhat:"bronze",drummonk:"wood",cymgiant:"bronze",apsara:"paper",idol:"bronze",roosterguard:"feather",umbrella:"paper",gatelion:"stone",raincaller:"paper",falseyou:"fur",hornet:"shell",spinner:"silk",porter:"wood",needler:"silk",websister:"silk",wolfrunner:"fur",warbanner:"wood",falcon:"feather",tuskguard:"clay",windborer:"fur",bonecitizen:"bone",answers:"scale",bull:"fur",brows:"bronze",greenlion:"fur",hundredeyes:"shell",goldhorn:"bronze",silverhorn:"bronze",twohorns:"bronze"};
const matter=e=>e.def&&e.def.matter||MATTER[e.type]||(e.def&&{rime:"scale",ember:"flame",hollow:"bone",verdant:"wood",glass:"stone",gale:"feather"}[e.def.school])||"fur";

const A9=NB.audio={
  init(){for(const e of["pointerdown","keydown","touchend"])addEventListener(e,unlock,{capture:true,passive:true});
    document.addEventListener("visibilitychange",()=>{if(!ctx)return;if(document.hidden)ctx.suspend().catch(()=>{});else ctx.resume().catch(()=>{})})},
  volume(){if(!mx)return;const o=NB.save.options;mx.volumes(+o.music||0,+o.sfx||0,ctx.currentTime)},
  /* above the clouds the road has a piece of its own, whatever kingdom is asked for; kings keep theirs */
  music(t){const up=NB.heaven&&NB.heaven.on;if(up&&/^region/.test(t)&&TRACKS.region10)t="region10";if(!TRACKS[t]&&/^boss/.test(t||"")&&TRACKS.boss10)t="boss10";want=TRACKS[t]?t:null},
  /* further songs: audio-songs.js */
  score,scales:SCALES,shapes:SHAPE,
  sfx(name,o){try{
    /* the plain sound of a hit gives way to the hero's own (see blow), the end of a room is played live */
    if((name==="hitHeavy"||name==="hitSteel")&&running()&&NB.fx&&NB.fx.leash&&NB.fx.leash()>0&&bank.has("vl_"+cast+"#0"))return;
    if(name==="clear"&&running()&&NB.save.options.sfx>0&&cadence(!!(NB.game.node&&NB.game.node.type==="boss")))return;
    if(o&&o.own&&running())name=mine(name);
    sfx(name,under(name,o||{}))}catch(x){NB.fail(x,"audio sfx "+name)}},
  /* for tools and tests */
  _place:{get ctx(){return ctx},get mx(){return mx},get goal(){return goal},bank,summon:x=>summon(x),forget:x=>forget(x)},
  _Track:Track,unlock,stats:()=>({state:ctx?ctx.state:"none",track:cur&&cur.name,section:cur&&cur.sec.id,intensity:+I.toFixed(2),voices:voices.filter(v=>v.end>ctx.currentTime).length,notes:cur?cur.live.size+old.reduce((a,o)=>a+o.t.live.size,0):0,loop:!!loop,bank:bank.size,total:D.keys().length,ducked}),
  dsp:D,tracks:TRACKS,_get:get,
  /* render a track or a list of effects offline: {track,sec,intensity(t),seed,from,sfx:[[time,name,vol]],music,fx} -> Promise<AudioBuffer> */
  offline(o){
    const sr=o.sr||44100,c=new OfflineAudioContext(2,Math.ceil(o.sec*sr),sr),M=mixer(c);M.volumes(o.music??.6,o.fx??.8,0);
    if(o.track){needs(TRACKS[o.track]).forEach(k=>get(k,true));const T=new Track(M,o.track,.05,o.seed||7,o.from||0),f=o.intensity||(()=>0);T.fade(1,0,.05);T.mix(f(0),0,.02);for(let t=0;t<o.sec;t+=.1){T.mix(f(t),t);T.run(t+.1)}}
    for(const[t,name,vol=1,v=0]of o.sfx||[]){const d=D.SFX[name],s=c.createBufferSource(),g=c.createGain();s.buffer=get(name+"#"+(v%d.n),true);g.gain.value=dB(d.db+20)*vol;s.connect(g);g.connect(M.sfx);if(M.send[d.rev])g.connect(M.send[d.rev]);s.start(t)}
    return c.startRendering()}
};

/* ===================================================== 5 events ===================================================== */
const CTL=["ctlHold","ctlSleep","ctlFear","ctlCharm","ctlFreeze"],falls={at:-9,n:0,k:0,big:-9},heard=new WeakSet();let heavy=0;
const PLAY={fight:1,clear:1,boss:1,safe:1},on=(e,f)=>NB.on(e,x=>{if(running())f(x)});
/* weight of a blow, shared with the effects so picture and sound always agree (see fx.js): 0 tick or helper, 1 light, 2 light finisher, 3 heavy,
   4 finisher or fusion, 5 art, 6 the big hit of the ultimate. All hits of one tick are one blow: they are collected and sounded once */
const weightOf=e=>NB.fx&&NB.fx.weight?NB.fx.weight(e):(e.amount||0)>=90?3:1;
const HIT={w:0,a:0,n:0,x:0,s:"steel",m:"",ab:null,crit:0,ca:0,chain:0,step:0,kill:0,iron:false},POP=[0,0,2,4,7,9,12,14,16,19],BEAT=.045,pop={at:-9,n:0};let storm=0,stormAt=0,burstAt=-9,greatAt=-9;
on("damage",e=>{
  const h=NB.hero,t=e.tgt;if(!t)return;
  if(t===h){if(e.kind==="dot"){sfx("foeHit",{vol:.8});return}const k=(e.dealt||0)/(h.maxHp||1);if(e.absorbed&&!(e.dealt>0)){sfx("shieldBlock",{vol:.7});return}sfx(k>.14?"hurtHeavy":"hurt",{vol:clamp(.75+k*3,.75,1.25)});if(k>.05)speak("Hurt",{at:.05,vol:clamp(.8+k*2,.8,1.2)});return}
  if(!e.src||e.src.team!=="hero"||e.kind==="dot")return;
  const w=weightOf(e),a=e.amount||0,s=D.SFX["imp_"+e.school]?e.school:"steel",q=HIT;
  /* helpers and echoes tick quietly, and not at all under a burst */
  if(!w){if(ctx.currentTime-burstAt>.25)sfx("imp_"+s,{x:t.x,vol:e.src.minion?.5:.6});return}
  if(w>q.w||w===q.w&&a>q.a){q.w=w;q.a=a;q.x=t.x;q.s=s;q.m=matter(t);q.iron=!!e.plate;if(e.src===h&&e.ability)q.ab=e.ability;q.step=e.ability&&e.ability.step||0}q.n++;if(e.crit){q.crit++;q.ca=Math.max(q.ca,a)}
});
on("critChain",e=>{HIT.chain=Math.max(HIT.chain,e.n)});
/* one counter blow may strike many: heard once */
let countAt=-9;on("damage",e=>{if(e.counter&&ctx.currentTime-countAt>.3){countAt=ctx.currentTime;sfx("counterHit",{x:e.tgt.x,great:1})}});
on("break",e=>{if(e.ent)sfx("plateBreak",{x:e.ent.x,great:1,vol:e.ent.boss?1.15:1})});
on("felled",e=>sfx("felled",{x:e.x,vol:clamp(.75+e.n*.04,.8,1.3),pitch:clamp(1.12-.02*e.n,.8,1.1)}));
/* the warnings of a deadly blow */
on("deadlySign",e=>sfx("deadly",{x:e.q.x,great:1}));
/* the moment to strike back, and the strike itself: the parry, then the weight of the hero's own great blow */
on("backNow",e=>sfx("backNow",{x:e.q.x,vol:e.q.deadly?1.2:1}));
let backAt0=-9;on("strikeBack",e=>{sfx("strikeBack",{x:e.h?e.h.x:0,great:1,vol:e.deadly?1.15:1})});
on("damage",e=>{if(e.back&&ctx.currentTime-backAt0>.3){backAt0=countAt=ctx.currentTime;sfx("backHit",{x:e.tgt.x,great:1})}});
on("deadlyNow",e=>sfx("deadlyNow",{x:e.q.x,great:1}));
/* the sound of one blow: the weapon, the weight under it, what the foe is made of; more floor from weight 4 on, and in front of the greatest a crack and a breath of silence.
   The school speaks only while the hero's own sounds are not ready */
const SCH=["imp_","imp_","impS_","imp3_","imp3_","imp3_","imp3_"],CRIT=[0,.72,.8,.95,1.15,1.25,1.3];
/* the weight under the weapon (vt vT), in dB for a blow of weight 1 to 6. A critical and a blow that brings a foe down are heavier; blows that come faster than about six in a second share it, so a flurry never hums */
const LOW=[0,-32.5,-29.5,-25.5,-20,-17,-14],press2={at:-9,w:0};
function weigh(w,x,k,at,many,down,crit){const n=ctx.currentTime+at,q=press2,r=w>q.w?1:clamp((n-q.at)/.16,.3,1);q.at=n;q.w=w;return vo(w>2?"T":"t",{x,at,great:k,vol:dB(LOW[w]+(w>2?14:26)+(down?2.5:0)+(crit?2.5:0))*many*r,pitch:down?.93:1})}
function blow(){const q=HIT,w=q.w;const ab=q.ab,m=q.m;q.ab=null;if(!w||!running()){q.w=q.n=q.crit=q.chain=q.a=q.ca=q.kill=0;return}
  const n=ctx.currentTime,x=q.x,ch=q.chain,c=q.crit,many=Math.min(1.22,1+.05*(q.n-1));q.w=q.n=q.crit=q.chain=0;const a=q.a;q.a=q.ca=0;const down=q.kill;q.kill=0;const back=bank.has("vF_"+cast+"#0");
  /* great blows: a dry crack, everything holds its breath, then the floor falls in */
  if((w>4||ch>4)&&n-greatAt>.5){greatAt=n;const g=w>5?.1:w>4?.08:.05;sfx("snap",{x,great:1,vol:(w>5?1.2:1)*(back?.6:1)});breathe(g);
    const f=back?.7:1;weigh(w>4?w:5,x*.6,true,g,many,down,0);if(w>5)sfx("deepU",{x:x*.4,at:g,great:1,vol:many*f});else if(w>4)sfx("deep5",{x:x*.5,at:g,great:1,vol:many*f});else sfx("burst5",{x:x*.6,at:g,great:1,vol:f});
    if(ch>4){sfx("lad5",{x,at:g,great:1,vol:(w>5?.7:1)*(back?.5:1)});if(w>4)sfx("burst5",{x,at:g+.02,great:1,vol:.5});burstAt=n}
    if(c){sfx("crit_"+q.s,{x,at:g,great:1,vol:back?.2:.55});vo("C",{x,at:g,great:1,vol:1.1})}vo("F",{x,at:g,great:1,vol:1.45});leadTo=n+g+.45;press();sing(ab,x,w,c,ch,g);pop.at=NB.time;pop.n=0;pops(c-1,x,g);return}
  const lone=!c||Math.abs(NB.time-pop.at)>.12;
  /* the hero's own weapon speaks first, then the school, then what the foe is made of */
  const own=w>3?vo("F",{x,vol:c?.85:1}):w>2?vo("h",{x,vol:many*(c?.8:1.05)}):vo("l",{x,vol:many*(w===2?1.3:.92+.06*Math.min(3,q.step))*(c?.8:1),take:Math.min(3,w===2?Math.max(2,q.step):q.step)*2+(Math.random()<.5?0:1),pitch:w===1?1+.02*Math.min(3,q.step):w===2?.94:1});if(w>2)leadTo=n+(w>3?.3:.14);if(w>3||c&&w>1)press();
  if(own)weigh(w,x,false,0,many,down,c);
  /* on armor every blow is a hammer on iron, higher the lighter it is */
  if(q.iron)sfx("plateHit",{x,vol:[0,.85,1,1.15,1.3,1.4,1.4][w]*(c?1.1:1),pitch:[1,1.12,1.04,.94,.84,.78,.75][w]});
  else if(m&&w<4&&n-(lastAt["mh_"+m]??-9)>(w>2?.1:.26))sfx("mh_"+m,{x,vol:[0,.85,1.05,1.35,1.4][Math.min(4,w)]*(own?.5:1)});sing(ab,x,w,c,ch);
  if(!own&&(!c||w>2))sfx(SCH[w]+q.s,{x,vol:many*(w===1?clamp(.85+a/200,.85,1.05):1)*(c?.8:1),pitch:w===1?1+.045*Math.min(3,q.step):w===4?.92:1});
  if(w>3)sfx("deep4",{x,vol:(own?.4:1)*many*(w>4?1.3:1),pitch:w>4?.85:1});
  if(!c)return;
  /* one blast, several criticals: the first has crack and drum, every further one a dry crack, one beat apart and one step of the scale higher */
  if(!lone&&!ch){pops(c,x,0);return}
  pop.at=NB.time;pop.n=0;
  storm=Math.max(0,storm-(n-stormAt)*2.2);stormAt=n;const calm=ch>1?1:1/(1+.35*storm);storm=Math.min(5,storm+1);
  const cry=vo("C",{x,vol:1.15*CRIT[w]*calm*many,pitch:ch===2?1.09:ch>2?.96:1});sfx("crit_"+q.s,{x,vol:(cry?.2:1)*CRIT[w]*calm*many*(ch===2?1.1:1),pitch:ch===2?1.09:ch>2?.96:1});pops(c-1,x,0);
  if(ch>1)sfx("lad"+Math.min(4,ch),{x,vol:back?.45:1});
  if(ch>2){burstAt=n;sfx("burst3",{x,at:.02,vol:(ch>3?1.42:1.18)*(back?.5:1),pitch:ch>3?.88:1.06})}
}
function pops(k,x,at){for(let i=0;i<k&&pop.n<POP.length-1;i++){pop.n++;sfx("critPop",{x,at:at+BEAT*(i+1),vol:(1.02-.03*pop.n)*.62,pitch:Math.pow(2,POP[pop.n]/12)})}}
/* the fall of small foes. All who die in one tick are one fall, and falls close together grow quieter; every further one sings a note higher, and a heap of them has the cymbals */
const DEAD={n:0,e:null};
function fall(){const q=DEAD,t=q.e,m=q.n;if(!t)return;q.e=null;q.n=0;if(!running())return;
  const n=ctx.currentTime,F=falls,a=n-F.at<.2?F.n+1:0,b=Math.min(6,a+m-1);F.k=n-F.at<.6?Math.min(5,F.k+1):0;F.at=n;F.n=a+m-1;
  const vol=(t.elite?1.35:1)*Math.pow(.84,F.k)*(m>1?1.12:1);sfx("md_"+matter(t),{x:t.x,vol,pitch:t.elite?.8:1+.03*F.k});if(!F.k&&(t.elite||!bank.has("md_"+matter(t)+"#1")))sfx("foeDie",{x:t.x,vol:t.elite?.8:1,pitch:t.elite?.8:1});
  for(let i=Math.max(1,a);i<=b;i++){const at=(a>1?i-a:i)*.06;tone([6,8,9,11,13,14,16][i],-27.5,{x:t.x,at,long:2,pri:3});if(i===1)tone(6,-27.5,{x:t.x,pri:3});
    if(i===2&&n-F.big>4){F.big=n;heat=Math.min(24,heat+5);luogu("q.ttc",-25,at+.05,t.x,3);if(cur)cur.ask=true}else if(i===4&&n-F.big<1)luogu("..C.C",-24,at,t.x,3)}}
NB.system("audio hits",()=>{blow();fall()},85);
/* ---- blows on their way ---- */
const mute=(names,t)=>{for(const v of voices)if(names.includes(v.n)&&v.end>t&&t-(lastAt[v.n]??-9)<.02){v.g.gain.setTargetAtTime(0,t,.004)}},SWINGS=["swing","swingHeavy"];
/* the element of a skill alone, for the blow that carries it on */
const abOf=s=>{const h=NB.hero,a=h&&h.def&&h.def.abilities&&h.def.abilities[s];return a?a.id:""},element=(s,o)=>{const n="e_"+abOf(s)+"_"+cast;if(D.SFX[n])sfx(n,o)};
on("form",e=>{swingSong(e);const w=e.w||1,n=ctx.currentTime,wd=Math.max(.08,e.wind||.2);mute(SWINGS,n);
  if(e.kind==="art"||e.kind==="fuse"||w>3)if(Math.random()<.42)speak("Effort",{at:Math.max(0,wd-.12),vol:w>3?1:.85});
  if(e.kind==="art"){sfx(mine("artDrum"));for(const c of e.key)if(c>="2"&&c<="4")element(+c,{vol:.8,at:.12});vo("H",{vol:1.2,pitch:clamp(.42/wd,.7,1.5)})||sfx("heave",{vol:1.15,pitch:clamp(.42/wd,.7,1.5)});return}
  if(e.kind==="fuse"){sfx("weave",{vol:.7});element(+e.key[0],{pitch:e.key[1]==="L"?1.12:.84})}
  if(w<3){const o={vol:w===2?1.3:1,pitch:(w===2?.84:1.02+.05*Math.min(3,e.n||0))};vo("L",o)||sfx("whip",o)}
  else{const o={vol:w===4?1.2:1,pitch:clamp(.42/wd,.7,1.7)*(w===4?.92:1)};vo("H",o)||sfx("heave",o)}});

let backN=0,backAt=-9;
on("deflect",e=>{const n=ctx.currentTime;backN=n-backAt<.6?Math.min(4,backN+1):0;backAt=n;sfx("tock",{x:e.x,vol:e.heavy?.8:.65,pitch:(e.heavy?.88:1)*Math.pow(2,[0,2,4,7,9][backN]/12)})});
on("landed",e=>{const t=e.ent;if(t)sfx("land",{x:t.x,vol:t.r>.8?1.3:1,pitch:t.r>.8?.8:1})});
let perfectAt=-9;on("perfect",()=>{perfectAt=ctx.currentTime;sfx("perfect",{great:1})});
on("dodge",()=>{if(ctx.currentTime-perfectAt>.6)sfx(mine("dodge"))});
/* a lit skill: one short sound, every button has its own note */
on("proc",e=>e.h&&e.h.back||sfx("litUp",{vol:e.again?.6:1,pitch:Math.pow(2,([0,0,2,4,7,12][e.slot]||0)/12)}));
on("procUsed",()=>sfx(mine("procHit")));
/* a click or Tab speaks up, a target picked for you only ticks */
let lockAt=-9;
on("lock",e=>{if(!e.ent)return;const n=ctx.currentTime,own=n-lastKey<.12;if(!own&&n-lockAt<.8)return;lockAt=n;sfx("lockOn",{vol:own?1:.45})});
on("ingredient",()=>sfx("ingredient"));
/* a held spell climbs a step, a point is won, the hero grows, a jar bursts */
const RISE=[0,2,4,7,9,12],up=n=>Math.pow(2,n/12);
on("rank",e=>{if(e.h===NB.hero)sfx("rank",{pitch:up(e.rank>=e.max?(e.max>3?12:7):[0,4,7,9][Math.min(3,e.rank-2)]||0),vol:e.rank>=e.max?1.2:.85})});
on("pip",e=>{if(e.h!==NB.hero)return;if(e.n>=e.max)sfx("pipFull");else sfx("pip",{pitch:up(RISE[Math.min(5,e.n-1)]||0)})});
/* the new level after a king ("grown") is heard when it is seen: 5-hud.js plays levelUp */
on("execute",e=>sfx("execute",{x:e&&e.tgt?e.tgt.x:undefined}));
on("propBreak",e=>{const p=e.p;if(p&&p.kind!=="web")sfx("propBreak",{x:p.x,pitch:clamp(.6/(p.r||.6),.7,1.25)})});
on("propHit",e=>{const p=e.p;if(p&&!p.onHit&&p.kind!=="bell"&&p.kind!=="lamp")sfx("foeHit",{x:p.x,pitch:.8})});
on("dash",()=>{sfx(mine("dash"),{vol:.85});vo("L",{at:.03,vol:.9,pitch:.78})});
NB.on("runStart",e=>{song.forms.length=0;song.lift=0;heat=0;order(e.h&&e.h.cls)});
on("castStart",e=>{if(e.ent===NB.hero)loopStart(e.cast);else if(e.ent.team==="foe")sfx("foeCast",{x:e.ent.x,vol:e.ent.boss?1.3:1})});
on("castEnd",e=>{if(e.ent===NB.hero){loopStop(.06);if(!e.cast.channel)sfx("castDone",{vol:.8})}});
on("interrupt",e=>{if(e.ent===NB.hero)loopStop(.03);else hush()});
on("cutOff",e=>{sfx("cutOff",{x:e.ent.x});if(e.piece)sfx("plateDrop",{x:e.ent.x})});
/* a long breath stops with the one who draws it */
const hush=()=>{const v=breath;breath=null;if(!v||!ctx||v.end<ctx.currentTime)return;const n=ctx.currentTime;v.g.gain.cancelScheduledValues(n);v.g.gain.setTargetAtTime(0,n,.07);try{v.s.stop(n+.5)}catch(x){}};
on("status",e=>{const s=e.s,t=e.tgt;if(!s||s.t<s.dur-.02)return;const x=t.x;if((s.id==="freeze"||s.id==="stun"||s.id==="root")&&CTL.some(k=>ctx.currentTime-(lastAt[k]??-9)<.3))return;if(s.id==="freeze")sfx("freeze",{x});else if(s.id==="stun")sfx("stunned",{x});else if(s.id==="root")sfx("root",{x,vol:.8});else if(s.id==="burn"&&s.stacks===1&&t!==NB.hero)sfx("ignite",{x,vol:.6})});
on("heal",e=>{if(e.tgt===NB.hero&&!e.quiet&&e.real>=10)sfx("heal",{vol:clamp(.6+e.real/120,.6,1.2)})});
on("shield",e=>{if(e.tgt===NB.hero)sfx("ward")});
on("summon",e=>{if(e.ent&&e.ent.team==="hero")sfx("summon",{x:e.ent.x,vol:.8})});
/* the signature of a skill: over what the skill itself asks for, which steps back a little. A changed skill adds the colour of its path, one rhythm for every learned node.
   It begins with the button (windup, for skills that swing first), so the gesture is heard with the gesture and the weight with the blow */
let long=null;const sign=(a,h)=>{const s=a.slot;let n="s_"+a.id+"_"+cast;if(!D.SFX[n])n="s_"+abOf(s)+"_"+cast;if(!D.SFX[n]||!bank.has(n+"#0"))return;const v=sfx(n,{x:h.x});long=v&&a.channel?{v,a,till:ctx.currentTime+a.channel.dur-.15}:null;
  learned(s).slice(0,3).forEach((q,i)=>{const k=nodeKey(q);if(!k)return;if(bank.has(k+"#0"))sfx(k,{at:.16+.24*i,free:1,x:h.x,vol:1-.15*i});else if(!asked.has(k)){asked.add(k);urge([k+"#0"])}})};
/* a channelled skill that is broken off takes its sound with it */
on("castEnd",e=>{const l=long;if(!l||!e.cast||e.cast.ability!==l.a)return;long=null;const n=ctx.currentTime;if(n<l.till){l.v.g.gain.cancelScheduledValues(n);l.v.g.gain.setTargetAtTime(0,n,.05);l.v.end=n+.2}});
on("windup",e=>{const q=D.HERO[cast]&&D.HERO[cast].sig[e.a.id];if(e.h===NB.hero&&(e.a.slot>1||e.a.plain)&&!e.a.form&&!(q&&q.lead)){sign(e.a,e.h);e.a.signed=NB.time}});
on("ability",e=>{const a=e.a;if(!a)return;const s=a.slot,h=NB.hero;if(a.ult){sfx(mine("ult"),{vol:.8});speak("Ult",{at:.95})}if(e.h!==h||!(s>1||a.plain)||a.form)return;
  const t=ctx.currentTime;for(const v of voices)if(v.n&&v.n[0]==="r"&&t-v.at<.03&&!v.low){v.low=1;v.g.gain.value*=.7}
  if(NB.time-(a.signed??-9)<1.2){a.signed=-9;return}sign(a,h)});
on("wave",e=>sfx("wave",{vol:e.n>1?1:.85}));
on("warn",()=>sfx("warn"));
on("death",e=>{
  if(e.ent===NB.hero){loopStop();sfx("heroDie")}
  else if(e.ent.boss){hush();sfx("bossDie");sfx("md_"+matter(e.ent),{vol:1.7,pitch:.62,at:.04});fell++;bossGone=1.8}
  else if(e.ent.team==="foe"){/* sounded once per tick, after the blow (see fall). The elite speaks for the others */const q=DEAD,v=e.ev;q.n++;if(!q.e||e.ent.elite)q.e=e.ent;if(v&&v.src&&v.src===NB.hero)HIT.kill++}
});
on("rewarded",e=>{const c=e.choice;if(!c||["boon","gearUp","coin","shop","heal"].some(n=>ctx.currentTime-(lastAt[n]??-9)<.6))return;sfx(/gear|item|weapon|relic/.test((c.kind||"")+(c.tag||""))?"gearUp":"boon",{vol:.9})});
let lastKey=-9;for(const q of["pointerdown","keydown"])addEventListener(q,e=>{if(ctx&&(e.key===undefined||e.key==="Tab"))lastKey=ctx.currentTime},{capture:true,passive:true});
/* some fights have two or three kings with overlap: fell counts the dead, met the ones who came. The music follows the one in the worst state */
let fell=0,met=[],home=false;const kings=()=>{const f=NB.foes&&NB.foes.kingsLeft;return f?f()||0:0},ask=id=>{if(cur&&cur.d.kings)cur.go=id};
NB.on("roomStart",()=>{fell=0;met=[];home=false;bossGone=0;heavy=0;song.forms.length=0;if(NB.hero&&NB.hero.cls!==cast)order(NB.hero.cls)});
/* the hall of heroes: whoever is looked at is made ready there, and shows his weapon: a light blow and a heavy one. A skill that is looked at is heard as well */
const show=(c,l)=>{const t0=performance.now(),go=()=>{if(look!==c||state!=="select"||!running())return;if(cast===c&&l.every(([n])=>!D.SFX[n]||bank.has(n+"#0")))for(const[n,at,vol]of l)sfx(n,{at,vol,free:1});else if(performance.now()-t0<6000)lookT=setTimeout(go,60)};go()};
NB.on("heroLook",e=>{look=e.cls;clearTimeout(lookT);const c=look,s=e.slot;lookT=setTimeout(()=>{if(state!=="select")return;if(c!==cast)order(c);
  show(c,s===undefined?[["vL_"+c,0,1],["vl_"+c,.12,1.2],["vH_"+c,.5,1],["vh_"+c,1,1.2]]:s===0?[["vL_"+c,0,1],["vl_"+c,.12,1.2],["vL_"+c,.3,1],["vl_"+c,.42,1.3]]:s===1?[["vH_"+c,0,1],["vh_"+c,.5,1.2]]:[["s_"+e.id+"_"+c,0,1]])},s===undefined?280:120)});
let bossGone=0,beat=0,weak=false,full=false,foot=0,tick=0,state="";
NB.on("state",s=>{state=s;loopStop();
  if(s==="victory"||s==="over")A9.music(s);
  if(s==="victory")A9.sfx("levelUp")});
NB.on("frame",dt=>{
  if(!ctx)return;const h=NB.hero,G=NB.game||{},play=PLAY[state]&&!G.paused;
  if(loop&&(!h||h.cast!==loop.c||!h.alive||(G.paused&&PLAY[state])))loopStop();
  /* the boss track ends with the boss; the region answers quietly */
  if(bossGone>0&&(bossGone-=dt)<=0&&state!=="victory"&&want&&/^boss/.test(want)&&!(state==="boss"&&(kings()||NB.ents.some(e=>e.alive&&e.boss&&e.team==="foe"))))A9.music(G.node&&G.node.last?"victory":"region"+want.slice(4));
  duck(!!(G.paused&&PLAY[state])||state==="dead",!!(h&&h.alive&&play&&h.hp/h.maxHp<.2));
  heat=Math.max(0,heat-dt*(ctx.currentTime-song.at>1.6?5:1.6));
  /* a king lifts his arm for a heavy blow: the orchestra holds its breath until it falls */
  if(state==="boss"&&running()&&NB.combat.teles)for(const q of NB.combat.teles)if(q.team==="foe"&&q.src&&q.src.boss&&q.dmg>0&&!heard.has(q)){const l=q.dur-q.t;if(l>.42)continue;heard.add(q);heavy=Math.max(heavy,q.dmg);
    if(q.dur>=.7&&q.dmg>=heavy*.75&&l>.12&&ctx.currentTime-kingTo>4.5){dip(.1,l,.1,.045);kingTo=ctx.currentTime+l}}
  if((tick-=dt)<=0){tick=.2;
    /* the open palm of the Buddha: the great calm in the middle of the riot */
    const palm=!!(NB.heaven&&NB.heaven.on&&NB.court&&NB.court.palm&&NB.court.palm.on);if(palm&&want!=="region10")A9.music("region10");
    if(cur&&cur.name==="region10"){if(palm&&cur.stay!=="P"){cur.stay=cur.go="P";cur.quick=true}else if(!palm&&cur.stay){/* the hand is gone: the riot breaks loose again, at the next bar */cur.stay=null;cur.go="K";cur.quick=true}}
    if(state==="fight"||state==="boss"){let n=0,el=0,b=null,k=1,hot=0;for(const e of NB.ents)if(e.alive&&e.team==="foe"){n++;if(e.elite)el++;
        if(e.boss){const q=e.hp/e.maxHp,p=typeof e.phase==="number"?e.phase:0,v=clamp(.5+fell*.08+(1-q)*.42+Math.min(.2,p*.08)+(q<.25?.15:0),0,1);if(v>=hot){hot=v;b=e;k=q}if(cur&&cur.d.kings&&!met.includes(e)){met.push(e);if(met.length>1)ask(cur.d.kings[Math.min(cur.d.kings.length-1,met.length-1)])}}}
      /* the last king is half down: the road motif goes up once more and comes home */
      if(b&&cur&&cur.d.kings&&!home&&met.length>=cur.d.kings.length&&fell>=cur.d.kings.length-1&&k<.5){home=true;ask(cur.d.home)}
      if(b)goal=hot;else if(state==="boss"&&kings())goal=.6;else goal=n?clamp(.46+n*.065+el*.12,0,1):.36}
    else goal=state==="select"?.5:state==="victory"||state==="over"?.4:state==="clear"?.12:0}
  if(!h||!h.alive||!play)return;
  if(h.toll>=100){if(!full){full=true;sfx("gourdFull")}}else full=false;
  const k=h.hp/h.maxHp;if(k<.28&&running()){if(!weak&&state!=="safe"){weak=true;speak("Low",{at:.35})}}else if(k>.4)weak=false;if(k<.3&&state!=="safe"){beat-=dt;if(beat<=0){beat=.62+k*1.5;sfx("heart",{vol:clamp(1.25-k*2,.6,1.2)})}}else beat=0;
  if(h.moving>1&&!(h.dashT>0)){foot-=dt*h.moving/6.2;if(foot<=0){foot=.31;const r="step"+((G.node&&G.node.region)||0);sfx(D.SFX[r]?r:"step0")}}
});
/* inner names for the files that add heroes and kingdoms */
(NB.kit=NB.kit||{}).audio={get A9(){return A9},get AHEAD(){return AHEAD},get ALIAS(){return ALIAS},get BEAT(){return BEAT},get BLOWN(){return BLOWN},get CAP(){return CAP},get CRIT(){return CRIT},get D(){return D},get DSP(){return DSP},get FALL(){return FALL},get FAM(){return FAM},get GAIN(){return GAIN},get HIT(){return HIT},get I(){return I},get MAXV(){return MAXV},get PLAY(){return PLAY},get PLUCKED(){return PLUCKED},get POP(){return POP},get PRESS(){return PRESS},get SCALES(){return SCALES},get SCH(){return SCH},get SHAPE(){return SHAPE},get STAND(){return STAND},get SWINGS(){return SWINGS},get TRACKS(){return TRACKS},get TRIM(){return TRIM},get Track(){return Track},get backAt(){return backAt},get backN(){return backN},get bank(){return bank},get beat(){return beat},get blow(){return blow},get bossGone(){return bossGone},get breath(){return breath},get breathe(){return breathe},get burstAt(){return burstAt},get chordOf(){return chordOf},get clamp(){return clamp},get ctx(){return ctx},get cur(){return cur},get curve(){return curve},get dB(){return dB},get degree(){return degree},get duck(){return duck},get duckAt(){return duckAt},get duckTo(){return duckTo},get ducked(){return ducked},get fill(){return fill},get first(){return first},get flying(){return flying},get foot(){return foot},get full(){return full},get gateTo(){return gateTo},get get(){return get},get goal(){return goal},get gone(){return gone},get greatAt(){return greatAt},get grid(){return grid},get hush(){return hush},get l(){return l},get lastAt(){return lastAt},get lastKey(){return lastKey},get lastV(){return lastV},get lockAt(){return lockAt},get loop(){return loop},get loopStart(){return loopStart},get loopStop(){return loopStop},get low(){return low},get mixer(){return mixer},get mute(){return mute},get mx(){return mx},get n(){return n},get needs(){return needs},get next(){return next},get old(){return old},get on(){return on},get place(){return place},get pop(){return pop},get pops(){return pops},get pump(){return pump},get queue(){return queue},get relX(){return relX},get resolve(){return resolve},get running(){return running},get sfx(){return sfx},get smooth(){return smooth},get state(){return state},get storm(){return storm},get stormAt(){return stormAt},get tick(){return tick},get timer(){return timer},get toBuffer(){return toBuffer},get under(){return under},get unlock(){return unlock},get voices(){return voices},get want(){return want},get weightOf(){return weightOf},get worker(){return worker}};
})();
