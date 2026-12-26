/* The Eighty-First Trial: languages. English is the source; the other languages are dictionaries (js/lang-xx.js) with their own font (js/font-xx.js), loaded only when they are chosen.
   NB.lang "en" | "zh" | "de" | "ja";  NB.t(text) one text;  NB.setLang(id) from now on;  NB.langMissing what had no translation.
   In every language but English the interface translates by itself: innerHTML and textContent of the page go through html() and NB.t, so nobody has to call anything.
   Element with _raw=true: its text is written as it is (a line that is typed letter by letter). NB.tag(text) = translated and marked, so that it is not looked up again inside a larger piece of html. */
"use strict";(()=>{
const LIST=NB.langs=[["en","English","en"],["zh","\u7e41\u9ad4\u4e2d\u6587","zh-Hant"],["de","Deutsch","de"],["ja","\u65e5\u672c\u8a9e","ja"]];
const A="\ue000",B="\ue001",WORD=/[A-Za-z]{2}/,N0="\\d+(?:[.,]\\d+)*",N1="("+N0+"(?:%?[ \u00a0]\u2192[ \u00a0][+\\-]?"+N0+")?)",NUM=new RegExp(N1,"g");      /* "8% to 14" counts as one number */
const GAPNUM=new RegExp("\\{\\d\\}|"+N1,"g"),books={},fonts={};let book=null,pats=[],cache=new Map(),done=new Set();
const miss=NB.langMissing=new Map();      /* text with its numbers as # -> one example */
NB.lang="en";
/* js/lang-xx.js calls this */
NB.addLang=(id,o)=>{const m=new Map(),p=[];for(const k in o){if(!o[k])continue;m.set(k,o[k]);if(k.includes("{1}"))p.push(k)}
  books[id]={m,p:p.sort((a,b)=>b.replace(/\{\d\}/g,"").length-a.replace(/\{\d\}/g,"").length).map(k=>{const g=[];return{re:new RegExp("^"+k.replace(/[.*+?^$()|[\]\\]/g,"\\$&").replace(/#|\{(\d)\}/g,(q,d)=>{g.push(d||"#");return d?"(.+?)":N1})+"$"),g,to:o[k]}})}};
const asian=()=>NB.lang==="zh"||NB.lang==="ja";
/* numbers as the language writes them */
const nr=NB.nr=s=>NB.lang==="de"?String(s).replace(/(?<=\d)[.,](?=\d)/g,c=>c==="."?",":"."):s;      /* NB.nr: for a number that is drawn, not written */
const put=(to,n,v)=>{let i=0;return to.replace(/#(\d)?|\{(\d)\}/g,(q,k,d)=>{if(d)return v&&v[d]!==undefined?v[d]:"";const x=k?n[k-1]:n[i++];return x===undefined?"":nr(x)})};
/* one text in the book: as it is, with its numbers as #, or as a sentence with a gap {1} */
function look(k){
  if(!book)return null;let r=book.m.get(k);if(r)return r.includes("#")?put(r,k.match(NUM)||[]):r;
  /* "A lotus root" at the beginning of a sentence is "a lotus root" in the book */
  if(/^An? [a-z]/.test(k)&&(r=book.m.get("a"+k.slice(1))))return r[0].toUpperCase()+r.slice(1);
  if(/\d/.test(k)){const n=[],q=k.replace(NUM,m=>(n.push(m),"#"));r=book.m.get(q);if(r)return put(r,n)}
  for(const p of book.p){const m=p.re.exec(k);if(!m)continue;const n=[],v={};if(p.g.every((g,i)=>g==="#"?n.push(m[i+1]):(v[g]=piece(m[i+1]))!==null))return put(p.to,n,v)}
  return null;
}
/* a name in a gap; if it is not in the book the sentence with the gap is not used */
const piece=s=>s.includes(A)?s:!WORD.test(s)?nr(s):look(s)||(/^the /.test(s)&&look("T"+s.slice(1)))||(/^[A-Z]/.test(s)&&look(s[0].toLowerCase()+s.slice(1)))||parts(s)||null;
const note=s=>{const k=s.replace(GAPNUM,m=>m[0]==="{"?m:"#");if(!miss.has(k))miss.set(k,s)};
const MARK={get","(){return NB.lang==="ja"?"\u3001":"\uff0c"},":":"\uff1a",";":"\uff1b",".":"\u3002","!":"\uff01","?":"\uff1f"};
/* smaller pieces: "Name 3", "20 Rage", "Rare, ", "Robe, Weapon". Only when every piece is known */
function parts(s,sep){
  let m=/^([\s,;:.+\-(]*)([\s\S]*?)([\s,;:.)!?]*)$/.exec(s),r;
  if((m[1]||m[3])&&m[2]&&(r=look(m[2])||parts(m[2])))return m[1]+r+(asian()?m[3].replace(/[,;:.!?]\s*/g,c=>MARK[c[0]]):m[3]);
  if((m=/^(.*?[A-Za-z)])(,? [x+]?[\d.,:%/]+)$/.exec(s))&&(r=look(m[1])))return r+(asian()?nr(m[2]).replace(/^, /,MARK[","]):nr(m[2]));
  if((m=/^([+\-]?[\d.,/]*\d%?\s(?:\u2192\s[+\-]?[\d.,]*\d%?\s)?)(.+)$/.exec(s))&&(r=look(m[2])))return asian()?nr(m[1]).trim()+r:nr(m[1])+r;
  if(s.includes(", ")){/* a list; a name may hold a comma itself */const l=s.split(", "),o=[];for(let i=0;i<l.length;){let n=Math.min(3,l.length-i),t=null;for(;n>0&&!t;n--){const x=l.slice(i,i+n).join(", ");if(n===l.length)continue;t=look(x)||(WORD.test(x)?n<3?parts(x):null:x);if(t){i+=n;o.push(t)}}if(!t)return null}return o.join(asian()?"\u3001":", ")}
  return null;
}
/* one line without line break */
function line(s){
  const r=look(s)||parts(s);if(r)return r;
  /* "Name: what it does" */
  const c=/^([^.:!?\d]{2,40}): (.+)$/.exec(s),ca=c&&look(c[1]),cb=ca&&(look(c[2])||parts(c[2]));if(cb)return ca+(asian()?MARK[":"]:": ")+cb;
  const l=s.split(/(?<=[.!?])\s+/);if(l.length>1){let bad=0;const q=l.map(x=>look(x)||parts(x)||(WORD.test(x)?(bad++,x):x));if(bad)note(s);if(bad<l.length)return q.join(asian()?"":" ");return s}
  note(s);return s;
}
const bare=s=>s.includes(A)?s.replace(/[\ue000\ue001]/g,""):s;      /* the marks never reach the page */
const own=new Set(LIST.map(x=>x[1])),key=/^(?:[A-Z0-9]{1,2}|[A-Z0-9]( [A-Z0-9])+|LMB|RMB)$/;
function trans(s){
  if(s.includes(A))s=s.replace(/[\ue000\ue001]/g,"");if(done.has(s)||key.test(s)||own.has(s))return s;
  const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s);let r=look(m[2]);
  if(!r)r=m[2].includes("\n")?m[2].split("\n").map(x=>WORD.test(x)?line(x.trim()):x).join("\n"):line(m[2]);
  return m[1]+r+m[3];
}
NB.t=s=>{
  if(NB.lang==="en")return s;if(typeof s!=="string"){if(s===null||s===undefined)return s;s=String(s)}
  let r=cache.get(s);if(r!==undefined)return r;if(!WORD.test(s))return bare(s);
  try{r=trans(s)}catch(x){r=s;NB.fail&&NB.fail(x,"lang")}if(cache.size>5000){cache.clear();done.clear()}cache.set(s,r);done.add(r);return r;
};
/* for html builders: f makes the translated text safe or pretty, the marks keep it from being looked up again */
NB.tag=(s,f)=>{const t=NB.t(s);return typeof t==="string"&&WORD.test(s)?A+f(t)+B:f(t)};

/* ---- html: text between tags. <b> <i> <em> <br> without attributes belong to the sentence, every other tag ends it.
   Pieces that are translated already (names in the middle of a sentence) become {1} {2} ---- */
const INL=/^<\/?(?:b|i|em|br)>$/i,ENT={"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&nbsp;":"\u00a0"},de=s=>s.includes("&")?s.replace(/&(?:amp|lt|gt|quot|nbsp);/g,m=>ENT[m]):s,en=s=>s.replace(/&(?!\w+;)/g,"&amp;").replace(/</g,"&lt;");
function seg(l){
  let a=0,b=l.length;const has=x=>x.k===0&&WORD.test(x.s);if(!l.some(has))return l.map(x=>x.k===0&&asian()&&l.length>1?x.s.replace(/^([,:]) /,(q,c)=>MARK[c]):x.k===0?nr(x.s):x.s).join("");
  const nm=x=>x.s.replace(/[<>/]/g,"").toLowerCase(),cl=x=>x.s[1]==="/";
  /* tags that only wrap the whole piece, or begin or end outside of it, stay outside */
  for(let go=true;go;){go=false;while(a<b&&l[a].k===0&&!l[a].s.trim())a++;while(b>a&&l[b-1].k===0&&!l[b-1].s.trim())b--;const p=l[a],q=l[b-1];if(p.k===1&&(cl(p)||nm(p)==="br")){a++;go=true;continue}if(q.k===1&&(!cl(q)||nm(q)==="br")){b--;go=true;continue}
    if(p.k===1){let d=0,e=-1;for(let i=a;i<b;i++)if(l[i].k===1&&nm(l[i])===nm(p)){d+=cl(l[i])?-1:1;if(!d){e=i;break}}if(e<0){a++;go=true;continue}if(e===b-1){a++;b--;go=true;continue}}
    if(q.k===1){let d=0,e=-1;for(let i=b-1;i>=a;i--)if(l[i].k===1&&nm(l[i])===nm(q)){d+=cl(l[i])?1:-1;if(!d){e=i;break}}if(e<0){b--;go=true}}}
  const m=l.slice(a,b),pre=l.slice(0,a).map(x=>x.s).join(""),post=l.slice(b).map(x=>x.s).join("");let r;
  if(m.length===1)r=en(NB.t(de(m[0].s)));
  else{const v=[""];let k="";for(const x of m)k+=x.k===2?"{"+(v.push(x.s)-1)+"}":x.k===0?de(x.s):x.s;const h=/^\s*/.exec(k)[0],k2=k.trim();r=whole(k2,v);
    if(r)r=h+r+/\s*$/.exec(k)[0];else{let bad=false;r=m.map(x=>{if(!has(x))return x.k===0?nr(x.s):x.s;const t=de(x.s),w=/^(\s*)([\s\S]*?)(\s*)$/.exec(t),q=look(w[2])||parts(w[2]);if(!q){bad=true;return x.s}return en(w[1]+q+w[3])}).join("");if(bad)note(k2)}}
  return pre+r+post;
}
/* a sentence with tags and gaps */
function whole(k,v){if(!book)return null;const n=[],q=k.replace(GAPNUM,m=>m[0]==="{"?m:(n.push(m),"#")),r=book.m.get(k)||book.m.get(q);return r?put(r.replace(/&(?!\w+;)/g,"&amp;"),n,v):null}
function html(h){
  if(!WORD.test(h))return NB.lang==="de"?bare(h).replace(/(?:^|>)[^<]+/g,x=>nr(x)):bare(h);let i=0,o="",l=[];const n=h.length,flush=()=>{if(l.length){o+=seg(l);l=[]}};
  while(i<n){const c=h[i];
    if(c==="<"){let e=h.indexOf(">",i);if(e<0)e=n;let t=h.slice(i,e+1);if(t.length<6&&INL.test(t))l.push({k:1,s:t});else{flush();if(t.length<3e3||t.includes(' title="'))t=t.replace(/ (title|aria-label|placeholder)="([^"]+)"/g,(m,a,s)=>" "+a+'="'+NB.t(s)+'"');o+=t}i=e+1}
    else if(c===A){let e=h.indexOf(B,i);if(e<0)e=n;l.push({k:2,s:h.slice(i+1,e)});i=e+1}
    else{let e=i;while(e<n&&h[e]!=="<"&&h[e]!==A)e++;l.push({k:0,s:h.slice(i,e)});i=e}}
  flush();return o;
}
NB.langHtml=html;

/* ---- the page: only while another language is on ---- */
const P=HTMLElement.prototype,H0=Object.getOwnPropertyDescriptor(Element.prototype,"innerHTML"),T0=Object.getOwnPropertyDescriptor(Node.prototype,"textContent"),CODE={STYLE:1,SCRIPT:1};let hooked=false;
function hook(on){
  if(on===hooked)return;hooked=on;if(!on){delete P.innerHTML;delete P.textContent;return}
  Object.defineProperty(P,"innerHTML",{configurable:true,enumerable:true,get:H0.get,set(v){H0.set.call(this,this._raw||CODE[this.tagName]?v:html(String(v)))}});
  Object.defineProperty(P,"textContent",{configurable:true,enumerable:true,get:T0.get,set(v){T0.set.call(this,this._raw||CODE[this.tagName]||typeof v!=="string"?v:WORD.test(v)?NB.t(v):nr(bare(v)))}});
}

/* ---- choosing ---- */
const mine=()=>{for(const l of navigator.languages||[navigator.language||""]){const k=String(l).slice(0,2).toLowerCase();if(LIST.some(x=>x[0]===k))return k}return"en"};
function on(id){
  NB.lang=id;book=books[id]||null;cache.clear();done.clear();const e=document.documentElement;e.lang=(LIST.find(x=>x[0]===id)||LIST[0])[2];for(const x of LIST)e.classList.toggle("l-"+x[0],x[0]===id);hook(id!=="en");font(id);
  document.title=NB.t("The Eighty-First Trial");cache.clear();done.clear();miss.clear();
}
/* fonts: js/font-xx.js calls NB.addFont(id,{weight:base64 of woff2}). All are called "Trial Han" and stand behind "Trial Serif"; only one language is in the page at a time */
NB.addFont=(id,o)=>{fonts[id]=Object.keys(o).map(w=>{const b=atob(o[w]),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);const[wt,st,ur]=w.split(" ");return new FontFace("Trial Han",u.buffer,Object.assign({weight:wt,style:st||"normal"},ur&&{unicodeRange:ur}))});if(NB.lang===id)font(id)};
function font(id){for(const k in fonts)if(k!==id)for(const f of fonts[k])document.fonts.delete(f);const l=fonts[id];if(!l)return;for(const f of l)document.fonts.add(f);Promise.all(l.map(f=>f.load())).then(()=>NB.emit("langFont",id),()=>{})}
const files=id=>["js/lang-"+id+".js","js/font-"+id+".js"],asked={};
/* a file that is missing must not stop the game: then the texts stay English */
const fetchLang=id=>{const l=files(id).map(f=>asked[f]||(asked[f]=new Promise(ok=>{const s=document.createElement("script");s.src=f;s.onload=s.onerror=ok;document.head.append(s)})));return Promise.all(l)};
/* the choice of the player: takes effect at once, on every open screen ("lang" is the signal for the interface) */
NB.setLang=(id,quiet)=>{if(!LIST.some(x=>x[0]===id))id="en";if(!quiet){NB.save.options.lang=id;NB.persist()}const go=()=>{if(id!=="en"&&!books[id]&&id!=="xx"){id="en"}on(id);NB.emit("lang",id);return id};return id==="en"||books[id]?Promise.resolve(go()):fetchLang(id).then(go)};
const reset=NB.resetSave;NB.resetSave=()=>{const l=NB.save.options.lang;reset();if(l){NB.save.options.lang=l;NB.persist()}};
/* for the collector of texts: a language without any words, so that everything lands in NB.langMissing */
NB.langRecord=o=>{books.xx={m:new Map(),p:[]};if(o)NB.addLang("xx",o);on("xx")};

/* start: the files of the language stand in the page before all others, so the first screen is right already */
const first=NB.save.options.lang||mine();
if(first!=="en"&&LIST.some(x=>x[0]===first)){for(const f of files(first)){asked[f]=Promise.resolve();document.write('<script src="'+f+'"></'+"script>")}
  NB.lang=first;hook(true);const late=document.write.bind(document,"<script>NB.langStart()</"+"script>");NB.langStart=()=>{delete NB.langStart;on(books[first]?first:"en")};late()}
else on("en");
})();
/* the seven characters of the names of the languages, for a page that has no such font yet (tools/fonts.py) */
if(typeof FontFace!=="undefined"){const n=/*NAMES*/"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";if(n){const b=atob(n),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);const f=new FontFace("Trial Names",u.buffer);document.fonts.add(f);f.load().catch(()=>{})}}
