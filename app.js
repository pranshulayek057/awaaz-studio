import {baseVoice,moodsOf,hinglish,cast} from './auto.js';
import {scene,topOf} from './scene.js';
const VERSION='1.1.2',NEWS=['Every theme now has its own moving scene: forest, moonlit village, neon city, candy land and desert sunrise.','New player and timeline: drag to move through the audio.','The voices talk while they speak, and History shows the shape of every audio.'];
const $=id=>document.getElementById(id),LS={get(k,d){try{return localStorage.getItem('awaaz.'+k)??d}catch(e){return d}},set(k,v){try{v==null?localStorage.removeItem('awaaz.'+k):localStorage.setItem('awaaz.'+k,v)}catch(e){}}};
const cap=s=>s[0].toUpperCase()+s.slice(1),el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
let toastT;const toast=(t,act,fn)=>{const b=$('toast');b.textContent=t;if(act){const x=el('button',{textContent:act,onclick:()=>{b.classList.remove('on');fn()}});x.style.cssText='margin-left:12px;min-height:36px;padding:4px 12px;color:var(--ink)';b.append(x)}b.classList.add('on');try{b.hidePopover();b.showPopover()}catch(e){try{b.showPopover()}catch(e){}}clearTimeout(toastT);toastT=setTimeout(()=>{b.classList.remove('on');try{b.hidePopover()}catch(e){}},act?7000:4200)};
$('ver').textContent=VERSION;
const IC={pen:'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',note:'M9 18V6l10-2v12M9 18a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zM19 16a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z',mic:'M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3',list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',clock:'M12 21a9 9 0 110-18 9 9 0 010 18zM12 7v5l3.5 2',wave:'M3 12h2l2-6 4 13 4-16 3 12 1-3h2',gear:'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.8v4.4M9 14.8v4.4',brush:'M20 4c-6 1-10 6-11 9l2 2c3-1 8-5 9-11zM8 14c-3 0-3 3-5 5 3 1 7 0 7-3',lock:'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3',down:'M12 4v11M7 11l5 5 5-5M5 20h14',bolt:'M13 3L5 14h6l-1 7 8-11h-6z',vol:'M4 10v4h4l5 4V6L8 10zM17 9a4.5 4.5 0 010 6'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`,PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a.9.9 0 001.4.75l10.4-6.8a.9.9 0 000-1.5L9.4 4.45A.9.9 0 008 5.2z"/></svg>',PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>';
for(const e of document.querySelectorAll('[data-i]'))e.insertAdjacentHTML('afterbegin',ic(e.dataset.i));
for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{if(e.target==d||e.target.closest('[data-x]'))d.close()});

// ---------- colours and faces ----------
const COL={female:'#ff9d78','female 2':'#ffc56b','british lady':'#f7a8c4',male:'#6fd0ff','young man':'#8fb6ff',kid:'#ffe066','kid boy':'#c8ec6a',grandpa:'#d9b999',giant:'#b7a2ff',tiny:'#ff9fe0',whisper:'#cfdcd8',robot:'#8ff0dc'},VOICES=Object.keys(COL);
const THEMES={forest:'Forest',midnight:'Midnight',dark:'Dark',candy:'Candy',sunrise:'Sunrise'};
let themeN='forest';
function theme(t){if(!THEMES[t])t='forest';themeN=t;document.documentElement.dataset.theme=t;document.querySelector('meta[name=theme-color]').content=topOf(t);for(const b of document.querySelectorAll('[data-t]'))b.setAttribute('aria-pressed',b.dataset.t==t);bgFrame(performance.now(),true);draw();if(H.length)list()}
// the new theme opens like a circle from the place that was selected
function change(t,e){LS.set('theme',t);const r=document.documentElement,b=e?.currentTarget?.getBoundingClientRect();if(b){r.style.setProperty('--tx',b.x+b.width/2+'px');r.style.setProperty('--ty',b.y+b.height/2+'px')}if(document.startViewTransition&&!calmM.matches&&t!=themeN)document.startViewTransition(()=>theme(t));else theme(t)}
for(const t in THEMES){const v=el('canvas',{width:320,height:224}),c=el('button',{className:'tc',onclick:e=>change(t,e)},v,el('span',{className:'nm',textContent:THEMES[t]}));c.dataset.t=t;c.setAttribute('aria-label',THEMES[t]+' theme');$('tg').append(c)}
function previews(){let i=0;for(const c of document.querySelectorAll('#tg canvas'))scene(c.getContext('2d'),Object.keys(THEMES)[i++],160,112,2,performance.now()/1000,0,null)}
$('thb').onclick=()=>{$('thd').showModal();previews()};
[18,34,46,28,40,22,12].forEach((h,i)=>{const e=el('i');e.style.cssText=`height:${h}px;background:${Object.values(COL)[i*2%12]};animation-delay:${-i*.13}s`;$('wv').append(e)});
// small drawn faces, one for each voice
function face(v){const c=COL[v],k='#2b2145',S=`stroke="${k}" stroke-width="3" stroke-linecap="round" fill="none"`;let r=22,b='',f='';
 if(v=='tiny')r=15;if(v=='giant')r=27;if(v.startsWith('kid'))r=20;
 if(v=='female')b=`<path d="M8 50Q4 6 32 6T56 50Z" fill="#7a3b1e"/>`;if(v=='female 2')b=`<circle cx="32" cy="8" r="8" fill="#7452c4"/><circle cx="32" cy="30" r="25" fill="#7452c4"/>`;
 if(v=='british lady')f=`<ellipse cx="32" cy="16" rx="28" ry="5" fill="#7a2ea0"/><path d="M18 15Q18 1 32 1T46 15Z" fill="#9c4cc4"/>`;
 if(v=='male')f=`<path d="M10 27Q10 7 32 8T54 27Q44 17 32 19T10 27Z" fill="#8a5430"/>`;if(v=='young man')f=`<path d="M9 26L14 8L22 14L30 4L36 13L46 7L55 26Q32 12 9 26Z" fill="#3f5fc0"/>`;
 if(v=='kid')b=`<circle cx="9" cy="24" r="8" fill="#b3541e"/><circle cx="55" cy="24" r="8" fill="#b3541e"/>`,f=`<path d="M13 26Q18 11 32 11T51 26Q42 18 32 20T13 26Z" fill="#b3541e"/>`;
 if(v=='kid boy')f=`<path d="M12 25Q14 9 32 9T52 25Z" fill="#d9400f"/><path d="M44 24H62" stroke="#d9400f" stroke-width="6" stroke-linecap="round"/>`;
 if(v=='grandpa')f=`<path d="M13 42Q32 72 51 42Q42 46 32 43T13 42Z" fill="#fff" stroke="#c9b9a5"/><circle cx="23" cy="31" r="7" ${S}/><circle cx="41" cy="31" r="7" ${S}/>`;
 if(v=='giant')b=`<path d="M10 14L14 0L24 10ZM54 14L50 0L40 10Z" fill="#7a5fd0"/>`;if(v=='tiny')b=`<circle cx="20" cy="20" r="8" fill="${c}"/><circle cx="44" cy="20" r="8" fill="${c}"/>`;
 if(v=='robot')return`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 14V5" ${S}/><circle cx="32" cy="5" r="4" fill="#d9400f"/><rect x="10" y="14" width="44" height="40" rx="8" fill="${c}"/><circle cx="23" cy="31" r="5" fill="${k}"/><circle cx="41" cy="31" r="5" fill="${k}"/><path d="M22 44H42M27 41V47M32 41V47M37 41V47" ${S}/></svg>`;
 const m=v=='whisper'?`<circle cx="32" cy="43" r="3" fill="${k}"/><path d="M36 56V40" stroke="#ffcf9f" stroke-width="7" stroke-linecap="round"/>`:v=='grandpa'?'<path d="M27 48Q32 52 37 48" '+S+'/>':`<path d="M25 ${v=='giant'?42:40}Q32 ${v=='giant'?52:48} 39 ${v=='giant'?42:40}" ${S}/>`,ex=v=='tiny'?6:9;
 return`<svg viewBox="0 0 64 64" aria-hidden="true">${b}<circle cx="32" cy="33" r="${r}" fill="${c}"/>${v=='whisper'?`<path d="M${32-ex-4} 31q4 -4 8 0M${32+ex-4} 31q4 -4 8 0" ${S}/>`:`<circle cx="${32-ex}" cy="31" r="3" fill="${k}"/><circle cx="${32+ex}" cy="31" r="3" fill="${k}"/>`}${m}${f}</svg>`}

const FI={};for(const v in COL){const i=new Image();i.onload=()=>{if(info)draw()};i.src='data:image/svg+xml,'+encodeURIComponent(face(v).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"'));FI[v]=i}
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');

// ---------- moving background ----------
const bc=$('bgc'),bx=bc.getContext('2d'),calmM=matchMedia('(prefers-reduced-motion:reduce)');let bgOn=LS.get('bg','1')=='1',lvl=0;
function level(){const a=$('au');if(!info||a.paused||!info.peaks)return 0;return info.peaks[Math.floor(a.currentTime/info.sec*info.peaks.length)]||0}
function bgFrame(now,force){const go=bgOn&&!calmM.matches;if(!force&&(document.hidden||!go))return;const d=Math.min(1.5,devicePixelRatio||1),w=innerWidth,h=innerHeight,W=Math.round(w*d),H=Math.round(h*d);if(!w||!h)return;if(bc.width!=W||bc.height!=H){bc.width=W;bc.height=H}
  lvl+=(level()-lvl)*.25;scene(bx,themeN,w,h,d,go?now/1000+40:52,go?lvl:0,1);if($('thd').open&&go)previews()}
$('bgon').checked=bgOn;$('bgon').onchange=()=>{bgOn=$('bgon').checked;LS.set('bg',bgOn?'1':'0');bgFrame(performance.now(),true)};

// ---------- examples ----------
const EX1=`title: golu-hide-and-seek
music: auto
0-4.5 | Golu the elephant loved hide and seek. But he had one BIG problem.
4.5-8 | He was, well, very big! So he hid behind a tiny flower.
8-11.5 | "Nobody can see me!" whispered Golu.
11.5 | sfx | sneeze
13-17.5 | "Found you!" laughed the monkey, with a nest on his head.
17.5-23 | Golu giggled and said, "Next time, I will hide behind the moon!"
23 | sfx | boing`;
const EX2=`title: excel-flash-fill
music: tech
0-5 | male, excited | एक्सेल में पाँच सौ नाम हैं, और आप एक-एक करके टाइप कर रहे हैं?
5-6.5 | male, bold | रुक जाइए!
6.5-12 | male | एक कॉलम में पूरा नाम है, राहुल शर्मा। आपको सिर्फ़ पहला नाम चाहिए।
12-17 | male | बगल वाले खाली कॉलम में पहला नाम लिखिए, और एंटर दबाइए।
17-21 | male, slow | अब नीचे वाले सेल में कंट्रोल और ई दबाइए।
21 | sfx | sparkle
21.5-25 | male, happy | और देखिए, पूरी लिस्ट अपने आप भर गई!`;
const HELP=`Write my script in this exact format for my Awaaz Studio tool, inside one code block:
title: short-file-name
music: auto | funny | happy | calm | tech | lullaby | suspense | adventure | epic | sad | none  (choose one)
START-END | voice, mood | words to speak
TIME | sfx | effect name
Rules: time is in seconds. Voices: female, female 2, british lady, male, young man, kid, kid boy, grandpa, giant, tiny, whisper, robot. Choose the voice that suits the gender and age of the speaker. Moods (optional): happy, excited, sad, scared, angry, slow, fast, loud, soft, bold, calm. Effects: pop, boing, whoosh, sneeze, ding, sparkle, click, thud, drum, slide up, slide down, wrong. Write Hindi in Devanagari, including English words (एक्सेल, मोबाइल). Write numbers as words. Keep about 2.3 words for each second. Put only one voice on each line. The story and words must be original.`;

// ---------- state ----------
const MOODL=['auto','funny','happy','calm','tech','lullaby','suspense','adventure','epic','sad','none'];
let mood=MOODL.includes(LS.get('mood2','auto'))?LS.get('mood2','auto'):'auto',seed=+LS.get('seed',0)||1+Math.floor(Math.random()*9998),narr=LS.get('narr','auto'),busy=false,lines=[],over={},title='audio',info=null,files={},hiS=false,W=null,scMus=null,autoMus='happy',fmt=LS.get('fmt','mp3'),SF=[],sampA=null,dirty=false;
try{over=JSON.parse(LS.get('over','{}'))}catch(e){}
const setSeed=s=>{seed=s;$('seed').textContent=s;LS.set('seed',s)};setSeed(seed);
$('src').value=LS.get('src',EX1);$('mv').value=LS.get('mv',45);$('fv').value=LS.get('fv',100);
const vol=()=>{$('mvo').textContent=$('mv').value;$('fvo').textContent=$('fv').value;LS.set('mv',$('mv').value);LS.set('fv',$('fv').value);for(const e of[$('mv'),$('fv')])e.style.setProperty('--v',(e.value-e.min)/(e.max-e.min)*100+'%')};vol();$('mv').oninput=$('fv').oninput=()=>{vol();stale()};
const stale=()=>{dirty=true;if(info)$('stale').hidden=false};
const music=()=>mood!='auto'?mood:scMus||autoMus;

// ---------- reading the script ----------
const sec=s=>{const p=s.split(':');return p.length>1?+p[0]*60+ +p[1]:+s};
function parse(src){let ttl='audio',mus=null;const out=[],N='(\\d+(?::\\d{1,2})?(?:\\.\\d+)?)',U='\\s*(?:seconds|sec|s)?\\s*',R='(?:-|–|—|to)\\s*',one=new RegExp('^\\[?\\s*'+N+U+'(?:'+R+N+U+')?\\]?$','i'),lead=new RegExp('^\\[?\\s*'+N+U+R+N+U+'\\]?\\s*[:.)]?\\s+(.+)$','i');
 for(let raw of src.split(/\r?\n/)){let s=raw.replace(/[*`]/g,'').trim();if(!s||/^[\s|:\-–—=]+$/.test(s))continue;
  let m=s.match(/^#*\s*(title|file|music|bgm)\s*[:=]\s*(.+)$/i);if(m){if(/title|file/i.test(m[1]))ttl=m[2].trim();else mus=m[2].trim().toLowerCase();continue}
  if(/^(#|\/\/)/.test(s))continue;
  s=s.replace(/^\|/,'').replace(/\|$/,'');let c=s.split(/\t|\|/).map(x=>x.trim()),a=null,b=null,t=c[0].match(one);
  if(t){a=sec(t[1]);b=t[2]?sec(t[2]):null;c.shift()}else if(c.length==1&&(t=s.match(lead))){a=sec(t[1]);b=sec(t[2]);c=[t[3]]}else if(/^(time|samay)$/i.test(c[0]))continue;else if(c[0]==='')c.shift();
  if(!c.length)continue;let d='',x,who=null;
  if(c.length>1&&(c[0]===''||c[0].split(/\s+/).length<6)){d=c[0];x=c[1]}else{x=c[0];const q=x.match(/^([\p{L}\p{M}][\p{L}\p{M}\p{N} ,]{0,30})\s*:\s+(.+)$/u);if(q&&q[1].split(/\s+/).length<4&&!/^(https?|note|नोट)$/i.test(q[1])){d=q[1];x=q[2]}}
  x=(x||'').trim();if(b!=null&&b<=a)b=null;if(!x)continue;
  if(/^(sfx|effect|sound)\b/i.test(d)){out.push({id:out.length,kind:'sfx',start:a,end:b,dir:d,text:x});continue}
  const p=x.match(/^\(([^)]*)\)\s*(.+)$/);if(p){d+=(d?', ':'')+p[1];x=p[2]}x=x.replace(/\([^)]*\)/g,'').trim();if(!/[\p{L}\p{N}]/u.test(x))continue;
  const auto=!baseVoice(d);if(auto){const w=d.split(',')[0].trim();if(w&&!/^(auto|voice|narrator)$/i.test(w)&&!moodsOf(w).length)who=w}
  out.push({id:out.length,kind:'voice',start:a,end:b,dir:d,text:x,orig:null,auto,who})}
 const vo=out.filter(l=>l.kind=='voice'),hv=vo.filter(l=>/[\u0900-\u097f]/.test(l.text)||hinglish(l.text)).length*2>=vo.length;for(const l of vo){const h=hinglish(l.text,hv);if(h){l.orig=l.text;l.text=h}}
 return{ttl:ttl.replace(/[^\p{L}\p{M}\p{N} ._-]/gu,'').trim()||'audio',mus,out}}
const keyOf=l=>l.id+'.'+(l.sub||0)+'|'+l.text;
function read(){const p=parse($('src').value);title=p.ttl;LS.set('src',$('src').value);const c=cast(p.out,narr);autoMus=c.music;
 const m=p.mus&&MOODL.slice(1).find(m=>new RegExp('\\b'+m+'\\b').test(p.mus));scMus=m||(p.mus&&/no|off/.test(p.mus)?'none':null);
 lines=c.lines.map((l,n)=>{if(l.kind!='voice')return{...l,n};const k=keyOf(l),a=l.voice||baseVoice(l.dir)||'female',v=over[k]||a,md=l.auto?l.mood||'':moodsOf(l.dir).join(', ');return{...l,n,key:k,autoV:l.auto&&!over[k],voice:v,mood:md,dir:v+(md?', '+md:'')}});chips();show()}
const known=s=>SF.some(n=>s.toLowerCase().includes(n))||/achoo|chheenk|bell|correct|magic|twinkle|spring|bounce|wind|fly|fall/i.test(s),ts=s=>s.toFixed(1)+' s';
function show(){const o=$('ls');o.textContent='';$('none').style.display=lines.length?'none':'';
 for(const l of lines){const t=el('button',{className:'t',type:'button',textContent:l.at!=null?l.at.toFixed(1)+' – '+ts(l.to):l.start!=null?+l.start.toFixed(1)+(l.end!=null?' – '+ +l.end.toFixed(1):'')+' s':'after previous',disabled:l.at==null,onclick:()=>play(l.at)}),li=el('li',{},t);
  if(l.kind=='voice'){const s=el('select');s.setAttribute('aria-label','Voice for: '+l.text.slice(0,40));for(const v of VOICES)s.add(new Option(cap(v),v));s.value=l.voice;s.disabled=busy;
   s.onchange=()=>{over[l.key]=s.value;LS.set('over',JSON.stringify(Object.fromEntries(Object.entries(over).slice(-300))));read();stale()};li.style.setProperty('--c',COL[l.voice]);const f=el('span',{innerHTML:face(l.voice)});li.append(el('div',{className:'vc'},f,el('div',{},s,...(l.autoV?[el('span',{className:'auto',textContent:'Chosen automatically'})]:[]))))}
  else li.append(el('div',{className:'vc'},el('span',{innerHTML:ic('bolt')}),el('span',{textContent:'Sound effect'})));if(l.at!=null)li.dataset.at=l.at;if(l.to!=null)li.dataset.to=l.to;
  const x=el('span',{className:'x',textContent:l.text}),w=[];if(l.kind=='voice'&&l.mood)x.append(el('span',{className:'mut',textContent:' ('+l.mood+')'}));if(l.orig)x.append(el('span',{className:'auto',textContent:'Converted to Hindi letters'}));
  if(l.kind=='sfx'&&SF.length&&!l.at&&!known(l.text))w.push('Unknown effect. Choose one from the Sound effects list.');
  if(l.over)w.push('Too long for its time. Shorten the words or give it more time.');else if(l.late)w.push('Started late because the previous line was too long.');
  for(const q of w)x.append(el('span',{className:'w',textContent:q}));li.append(x);o.append(li)}}
function chips(){for(const b of $('moods').children){const m=b.dataset.m;b.setAttribute('aria-pressed',m==mood);if(m=='auto')b.replaceChildren('Auto',el('small',{textContent:' · '+(music0()=='none'?'no music':music0())}))}}
const music0=()=>scMus||autoMus;
for(const m of MOODL){const b=el('button',{textContent:m=='none'?'No music':cap(m),onclick:()=>{mood=m;LS.set('mood2',m);chips();stale()}});b.dataset.m=m;$('moods').append(b)}
$('nar').add(new Option('Automatic','auto'));for(const v of VOICES)$('nar').add(new Option(cap(v),v));$('nar').value=narr;$('nar').onchange=()=>{narr=$('nar').value;LS.set('narr',narr);read();stale()};

// ---------- engine ----------
let lock=null;
const setBusy=b=>{busy=b;document.body.classList.toggle('busy',b);$('go').hidden=b;$('stop').hidden=!b;if(b)navigator.wakeLock?.request('screen').then(l=>{if(busy)lock=l;else l.release()}).catch(()=>{});else{lock?.release().catch(()=>{});lock=null}for(const e of document.querySelectorAll('#go,#paste,#ex1,#ex2,#clr,#tune,#moods button,#mv,#fv,#nar,#vs button,#fx button,#ls select,.hi [data-o]'))e.disabled=b;if(!b)$('stat').classList.remove('on')};
const status=(t,p)=>{$('stat').classList.add('on');$('st').textContent=t;if(p!=null)$('bar').firstChild.style.width=Math.round(p*100)+'%'},fail=t=>{setBusy(false);$('err').textContent=t;$('err').classList.add('on')};
function start(){W=new Worker('engine.js',{type:'module'});W.onerror=e=>{e.preventDefault?.();fail('The audio engine stopped. Reload the page and try again.');W.terminate();start()};W.onmessage=onmsg}
let built=false,job=null,talkB=null;
async function onmsg({data:m}){switch(m.type){
 case'ready':if(built)return;built=true;SF=m.sfx;for(const v of VOICES){const b=el('button',{className:'vb',innerHTML:face(v),onclick:()=>{talkB=b;begin(v);W.postMessage({type:'sample',dir:v,text:hiS?'नमस्ते! मैं आपकी कहानी सुनाने के लिए तैयार हूँ।':'Hello! I am ready to tell your story.'})}});b.style.setProperty('--c',COL[v]);b.append(cap(v));b.setAttribute('aria-label','Play a sample of the '+v+' voice');$('vs').append(b)}
  for(const s of SF)$('fx').append(el('button',{textContent:'▶ '+s,onclick:()=>{talkB=null;begin('robot');W.postMessage({type:'sfx',name:s})}}));read();if(busy)setBusy(true);break;
 case'download':status(`Downloading the voice model, first time only… ${m.mb.toFixed(0)} MB of 92 MB`,m.p);break;
 case'status':{status(m.text,m.p);const k=/line (\d+) of/.exec(m.text);if(k){const l=lines.filter(l=>l.kind=='voice')[k[1]-1];if(l)$('sf').innerHTML=face(l.voice)}break}case'note':toast(m.text);break;
 case'line':{const l=lines[m.i];if(l){l.at=m.at;l.to=m.end;l.over=m.over;l.late=m.late}break}
 case'sample':{setBusy(false);if(sampA){sampA.pause();URL.revokeObjectURL(sampA.src)}$('au').pause();sampA=new Audio(URL.createObjectURL(new Blob([m.wav],{type:'audio/wav'})));{const b=talkB;talkB=null;if(b){sampA.onplay=()=>b.classList.add('talk');sampA.onpause=sampA.onended=()=>b.classList.remove('talk')}}sampA.play().catch(()=>toast('Select the button again to play.'));break}
 case'error':fail(m.text);break;
 case'done':{setBusy(false);dirty=false;$('stale').hidden=true;const pk=[];for(let i=0;i<300;i++)pk.push(Math.max(...m.peaks.slice(i*3,i*3+3)));
  info={sec:m.sec,peaks:pk,clips:m.clips.map(({at,end,name})=>({at,end,name})),lines:lines.filter(l=>l.at!=null).map(l=>({kind:l.kind,at:+l.at.toFixed(3),to:+l.to.toFixed(3),dir:l.dir||'',text:l.orig||l.text})),title,date:Date.now(),music:job.mood,seed};
  files={mix:{wav:m.mix,mp3:m.m3.mix},voice:{wav:m.voice,mp3:m.m3.voice},bgm:m.bgm?{wav:m.bgm,mp3:m.m3.bgm}:null};
  show();present();await keep();$('res').scrollIntoView({behavior:calmM.matches?'auto':'smooth',block:'nearest'});break}}}
function begin(v){$('sf').innerHTML=face(v||'female');$('err').classList.remove('on');setBusy(true);status('Preparing…',0)}
$('stop').onclick=()=>{W.terminate();start();setBusy(false);toast('Cancelled.')};
$('go').onclick=()=>{if(busy)return;read();if(!lines.length)return fail('Write or paste a script first.');begin();$('au').pause();sampA?.pause();job={lines:lines.map((l,i)=>({...l,id:i})),mood:music(),seed,musicVol:$('mv').value/100,fxVol:$('fv').value/100};W.postMessage({type:'build',job})};
let rt;$('src').oninput=()=>{clearTimeout(rt);LS.set('src',$('src').value);rt=setTimeout(()=>{if(!busy){read();stale()}},350)};
const put=v=>{over={};LS.set('over','{}');$('src').value=v;read();stale()};$('ex1').onclick=()=>put(EX1);$('ex2').onclick=()=>put(EX2);
$('paste').onclick=async()=>{try{const t=await navigator.clipboard.readText();if(!t.trim())return toast('The clipboard is empty. Copy a script first.');put(t);toast('Script pasted.')}catch(e){$('src').focus();$('src').select();toast('Press and hold in the script box, then choose Paste.')}};
$('clr').onclick=()=>{const o=$('src').value;put('');$('src').focus();if(o.trim())toast('Script cleared.','Undo',()=>put(o))};
$('tune').onclick=()=>{setSeed(1+Math.floor(Math.random()*9998));info?stale():toast('New tune selected. Select “Create audio” to hear it.')};
for(const[i,h]of[['lE',false],['lH',true]])$(i).onclick=()=>{hiS=h;$('lE').setAttribute('aria-pressed',!h);$('lH').setAttribute('aria-pressed',h)};
$('cp').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(HELP)}catch(e){const t=el('textarea',{value:HELP});document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}toast(ok?'Instructions copied.':'Copying is blocked in this browser.')};

// ---------- result ----------
function present(){const a=$('au');if(a.src)URL.revokeObjectURL(a.src);const f=files.mix;a.src=URL.createObjectURL(new Blob([f.wav||f.mp3],{type:f.wav?'audio/wav':'audio/mpeg'}));$('rt').textContent=info.title+' · '+info.sec.toFixed(1)+' seconds';$('res').classList.add('on');btns();clock();draw()}
function clock(){const a=$('au');$('ct').textContent=mmss(a.currentTime)+' / '+mmss(info?info.sec:0);const p=a.paused;if($('pp').dataset.p!=String(p)){$('pp').dataset.p=p;$('pp').innerHTML=p?PLAY:PAUSE;$('pp').setAttribute('aria-label',p?'Play':'Pause');document.body.classList.toggle('sing',!p)}$('tl').setAttribute('aria-valuenow',Math.round(a.currentTime));$('tl').setAttribute('aria-valuemax',Math.round(info?info.sec:0));$('tl').setAttribute('aria-valuetext',mmss(a.currentTime));
 for(const li of $('ls').children){const on=!p&&a.currentTime>=+li.dataset.at&&a.currentTime<+li.dataset.to;if(on!=li.classList.contains('now')){li.classList.toggle('now',on);li.querySelector('.vc span')?.classList.toggle('talk',on)}}}
function btns(){for(const[i,k]of[['fM','mp3'],['fW','wav']]){$(i).setAttribute('aria-pressed',fmt==k)}const has=k=>!!files[k]&&!!(files[k].wav||files[k].mp3),talk=info.clips.length>0;$('d2').disabled=!has('voice')||!talk;$('d3').disabled=!has('bgm');$('d4').disabled=!talk;const f=mk('mix');$('sh').hidden=!(f&&navigator.canShare&&navigator.canShare({files:[f]}))}
function mk(k){const f=files[k];if(!f)return null;const e=fmt=='wav'&&f.wav?'wav':f.mp3?'mp3':'wav';return new File([f[e]],info.title+({voice:'-voice',bgm:'-music'}[k]||'')+'.'+e,{type:e=='wav'?'audio/wav':'audio/mpeg'})}
$('fM').onclick=()=>{fmt='mp3';LS.set('fmt',fmt);btns()};$('fW').onclick=()=>{fmt='wav';LS.set('fmt',fmt);btns();if(info&&!files.mix.wav)toast('This saved audio is in MP3. Select “Create audio” to make a WAV file.')};
function draw(){if(!info||!$('res').classList.contains('on'))return;const c=$('tl'),r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;const W=Math.round(r.width*d),Hh=Math.round(r.height*d);if(c.width!=W||c.height!=Hh){c.width=W;c.height=Hh}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);const w=r.width,h=r.height,pad=14,X=s=>pad+s/info.sec*(w-2*pad),mid=112,now=$('au').currentTime,live=!$('au').paused;g.clearRect(0,0,w,h);
 for(const k of info.clips){g.fillStyle=COL[k.name]+'24';g.beginPath();g.roundRect(X(k.at)-3,8,Math.max(8,X(k.end)-X(k.at)+6),154,12);g.fill()}
 wave(g,info,X(0),w-2*pad,mid,48,3,2,now);
 g.font='600 13px system-ui';g.textBaseline='middle';for(const k of info.clips){const x=X(k.at),cw=X(k.end)-x,on=live&&now>=k.at&&now<k.end,z=on?34+Math.sin(performance.now()/70)*2.5:28;if(cw>18&&FI[k.name].complete)g.drawImage(FI[k.name],x+14-z/2,30-z/2,z,z);g.fillStyle=COL[k.name];if(cw>g.measureText(k.name).width+36)g.fillText(k.name,x+33,31)}
 for(const l of info.lines)if(l.kind=='sfx'){const x=X(l.at),t=l.text,tw=g.measureText(t).width+20,p=Math.min(x,w-tw-4);g.fillStyle='#ffffff26';g.beginPath();g.roundRect(p,166,tw,22,11);g.fill();g.fillStyle='#fff';g.fillText(t,p+10,177.5)}
 g.font='12px system-ui';g.fillStyle='#ffffffb0';const st=info.sec>60?10:5;for(let s=0;s<info.sec-1;s+=st)g.fillText(s+'s',X(s),h-10);
 const q=X(Math.min(now,info.sec));g.fillStyle='#fff';g.fillRect(q-1,6,2,h-26);g.beginPath();g.arc(q,8,6,0,7);g.fill()}
// coloured shape of the sound; the part already played is brighter
function wave(g,f,x0,w,mid,amp,step,bw,now){const pk=f.peaks,mx=Math.max(...pk,.01),n=Math.floor(w/step);for(let i=0;i<n;i++){const s=(i+.5)/n*f.sec,k=f.clips.find(k=>s>=k.at&&s<k.end),a=Math.floor(i/n*pk.length),h=Math.max(1.2,Math.max(...pk.slice(a,a+Math.max(1,Math.ceil(pk.length/n))))/mx*amp);g.globalAlpha=now==null||s<=now||!now?1:.55;g.fillStyle=k?COL[k.name]:'#ffffff50';g.beginPath();g.roundRect(x0+i*step,mid-h,bw,h*2,bw/2);g.fill()}g.globalAlpha=1}
const play=s=>{const a=$('au');if(!a.src)return;sampA?.pause();a.currentTime=s;a.play().catch(()=>{});$('tl').scrollIntoView({block:'nearest'})};
{const at=e=>{const r=$('tl').getBoundingClientRect();return Math.min(info.sec-.05,Math.max(0,(e.clientX-r.left-14)/(r.width-28)*info.sec))};let dr=false;$('tl').onpointerdown=e=>{if(!info)return;dr=true;$('tl').setPointerCapture(e.pointerId);$('au').currentTime=at(e)};$('tl').onpointermove=e=>{if(dr)$('au').currentTime=at(e)};$('tl').onpointercancel=()=>{dr=false};$('tl').onpointerup=e=>{if(dr){dr=false;play(at(e))}};
 $('tl').onkeydown=e=>{const a=$('au'),k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){a.currentTime=Math.min(info.sec-.05,Math.max(0,a.currentTime+k));e.preventDefault()}else if(e.key==' '||e.key=='Enter'){$('pp').click();e.preventDefault()}}}
$('pp').onclick=()=>{const a=$('au');if(a.paused)play(a.ended?0:a.currentTime);else a.pause()};$('av').oninput=()=>{$('au').volume=$('av').value/100;fill($('av'));LS.set('vol',$('av').value)};
for(const e of['play','pause','ended','timeupdate','loadedmetadata'])$('au').addEventListener(e,()=>{clock();draw()});$('au').onseeked=()=>{clock();draw()};$('au').onplay=()=>sampA?.pause();
let lastF=0;(function tick(now){requestAnimationFrame(tick);if(now-lastF<(busy?90:32))return;lastF=now;if(info&&!$('au').paused){clock();draw()}bgFrame(now)})(0);
addEventListener('resize',()=>{draw();list();bgFrame(performance.now(),true)});
const fill=e=>e.style.setProperty('--v',(e.value-e.min)/(e.max-e.min)*100+'%');$('av').value=LS.get('vol',100);$('au').volume=$('av').value/100;fill($('av'));fill($('mv'));fill($('fv'));
const save=f=>{const a=el('a',{href:URL.createObjectURL(f),download:f.name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
$('d1').onclick=()=>save(mk('mix'));$('d2').onclick=()=>save(mk('voice'));$('d3').onclick=()=>save(mk('bgm'));$('sh').onclick=()=>navigator.share({files:[mk('mix')],title:info.title}).catch(()=>{});
const st=s=>{const ms=Math.round(s*1000),p=(n,l=2)=>String(n).padStart(l,'0');return p(Math.floor(ms/36e5))+':'+p(Math.floor(ms/6e4)%60)+':'+p(Math.floor(ms/1000)%60)+','+p(ms%1000,3)},txt=(s,n)=>new File(['\ufeff'+s],n,{type:'text/plain'});
$('d4').onclick=()=>save(txt(info.lines.filter(l=>l.kind=='voice').map((l,i)=>`${i+1}\n${st(l.at)} --> ${st(l.to)}\n${l.text}\n`).join('\n'),info.title+'.srt'));
$('d5').onclick=()=>save(txt(`AUDIO RECORD\nTitle: ${info.title}\nCreated: ${new Date(info.date).toLocaleString()}\nLength: ${info.sec.toFixed(1)} seconds\nMade with: Awaaz Studio\n\nVoice: computer-generated with Kokoro-82M, Apache 2.0 licence (commercial use allowed). No real person's voice was copied by this app.\nMusic: ${info.music=='none'?'none':info.music+', tune '+info.seed+', written note by note by this app. No recordings or samples were used.'}\nEffects: generated by this app.\n\nTIMELINE\n${info.lines.map(l=>`${l.at.toFixed(2)}-${l.to.toFixed(2)} | ${l.dir} | ${l.text}`).join('\n')}\n`,info.title+'-record.txt'));

// ---------- history ----------
let DB=null;const dbp=new Promise(ok=>{try{const r=indexedDB.open('awaaz',1);r.onupgradeneeded=()=>{r.result.createObjectStore('items',{keyPath:'id'});r.result.createObjectStore('audio')};r.onsuccess=()=>ok(DB=r.result);r.onerror=()=>ok(null)}catch(e){ok(null)}});
const tx=async(s,m,f)=>{await dbp;if(!DB)throw Error('no storage');return new Promise((ok,no)=>{const t=DB.transaction(s,m),r=f(t.objectStore(s));t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>no(t.error)})};
const db={all:()=>tx('items','readonly',s=>s.getAll()),get:id=>tx('items','readonly',s=>s.get(id)),put:x=>tx('items','readwrite',s=>s.put(x)),del:id=>tx('items','readwrite',s=>s.delete(id)),aget:id=>tx('audio','readonly',s=>s.get(id)),aput:(id,x)=>tx('audio','readwrite',s=>s.put(x,id)),adel:id=>tx('audio','readwrite',s=>s.delete(id))};
var H=[];let curId=null,shown=10,uid=LS.get('uid',null);
const mine=x=>!x.deleted&&(!x.owner||x.owner==uid);
async function loadH(){try{H=(await db.all()).sort((a,b)=>b.created-a.created)}catch(e){H=[]}list()}
const sig=x=>JSON.stringify([x.script,x.over,x.music,x.seed,x.mv,x.fv,x.narr]);
async function keep(){const ov={};for(const l of lines)if(l.key&&over[l.key])ov[l.key]=over[l.key];const x={title,script:$('src').value,over:ov,mood,music:job.mood,seed,mv:+$('mv').value,fv:+$('fv').value,narr,sec:info.sec,info,updated:Date.now(),dirty:true,parts:0};
  const same=H.find(h=>mine(h)&&sig(h)==sig(x));x.id=same?same.id:Date.now().toString(36)+Math.random().toString(36).slice(2,8);x.created=same?same.created:Date.now();x.owner=uid;if(same)x.oldParts=Math.max(same.parts||0,same.oldParts||0);curId=x.id;
  try{await db.aput(x.id,{mix:files.mix.mp3,voice:files.voice.mp3,bgm:files.bgm?.mp3||null});await db.put(x);navigator.storage?.persist?.().catch(()=>{});await loadH();sync()}catch(e){toast('This browser could not save the audio in History. Download it now to keep it.')}}
const when=t=>new Date(t).toLocaleString(undefined,{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
function list(){const q=$('hq').value.trim().toLowerCase(),a=H.filter(mine),f=q?a.filter(x=>(x.title+' '+x.script).toLowerCase().includes(q)):a,o=$('hl');o.textContent='';$('hq').hidden=a.length<4&&!q;$('hn').hidden=a.length>0;$('hc').textContent=a.length?a.length+(a.length==1?' audio':' audios'):'';
 for(const x of f.slice(0,shown)){const pl=$('au').src&&curId==x.id&&!$('au').paused,b=(t,fn,o)=>{const e=el('button',{textContent:t,onclick:fn});if(o){e.dataset.o='';e.disabled=busy}return e},p=el('button',{className:'p',innerHTML:pl?PAUSE:PLAY,onclick:()=>curId==x.id&&!$('au').paused?$('au').pause():open_(x.id,true)});p.setAttribute('aria-label',(pl?'Pause ':'Play ')+x.title);p.dataset.o='';p.disabled=busy;
  const mw=el('canvas');mw.setAttribute('aria-hidden','true');
  o.append(el('div',{className:'hi'+(x.id==curId?' cur':'')},p,el('div',{},el('b',{textContent:x.title}),el('span',{className:'mut',textContent:`${when(x.created)} · ${x.sec.toFixed(0)} s · ${x.music=='none'?'no music':x.music}`})),mw,el('div',{className:'a'},b('Open',()=>open_(x.id,false),1),b('Download',()=>dl(x.id)),b('Delete',()=>del(x.id)))));mini(mw,x.info)}
 if(q&&!f.length)o.append(el('p',{className:'mut',textContent:'No saved audio matches your search.'}));$('hm').hidden=f.length<=shown}
function mini(c,f){const r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width||!f?.peaks)return;c.width=r.width*d;c.height=r.height*d;const g=c.getContext('2d');g.scale(d,d);g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--tl');g.beginPath();g.roundRect(0,0,r.width,r.height,10);g.fill();wave(g,f,8,r.width-16,r.height/2,r.height/2-7,4,2.5)}
$('hq').oninput=()=>{shown=10;list()};$('hm').onclick=()=>{shown+=20;list()};$('hb').onclick=()=>$('sh2').scrollIntoView({behavior:calmM.matches?'auto':'smooth'});$('au').addEventListener('play',list);$('au').addEventListener('pause',list);
async function audioOf(x){let a=await db.aget(x.id);if(a)return a;if(!x.parts)throw Error('This audio is not on this device yet. Open Awaaz Studio on the device where you created it, or create it again.');if(!cloud||!user)throw Error('Sign in to sync to get this audio, or create it again.');toast('Getting the audio from your account…');a={mix:await cloud.getAudio(user.uid,x.id,x.parts),voice:null,bgm:null};await db.aput(x.id,a);return a}
async function open_(id,go){if(busy)return;const x=H.find(h=>h.id==id);if(!x)return;let a=null;try{a=await audioOf(x)}catch(e){toast(navigator.onLine?e.message:'There is no internet connection.')}
 if(!go||a){$('src').value=x.script;over={...x.over};LS.set('over',JSON.stringify(over));mood=MOODL.includes(x.mood)?x.mood:'auto';LS.set('mood2',mood);narr=x.narr||'auto';$('nar').value=narr;LS.set('narr',narr);setSeed(x.seed);$('mv').value=x.mv;$('fv').value=x.fv;vol();read()}
 if(!a)return;curId=id;info=x.info;dirty=false;$('stale').hidden=true;files={mix:{mp3:a.mix},voice:a.voice?{mp3:a.voice}:null,bgm:a.bgm?{mp3:a.bgm}:null};present();list();if(go)play(0);else $('sc').scrollIntoView({block:'start'})}
async function dl(id){const x=H.find(h=>h.id==id);try{const a=await audioOf(x);save(new File([a.mix],x.title+'.mp3',{type:'audio/mpeg'}))}catch(e){toast(navigator.onLine?e.message:'There is no internet connection.')}}
async function del(id){const x=H.find(h=>h.id==id);if(!x)return;x.deleted=true;x.dirty=true;x.updated=Date.now();x.wait=Date.now()+7500;await db.put(x);list();toast('“'+x.title+'” deleted.','Undo',async()=>{x.deleted=false;x.updated=Date.now();delete x.wait;await db.put(x);list();sync()});setTimeout(async()=>{const y=await db.get(id);if(y?.deleted){if(curId==id)curId=null;if(y.owner){sync()}else{await db.del(id);await db.adel(id);loadH()}}},8000)}

// ---------- sync ----------
let cloud=null,user=null,syncing=false,again=false,syncErr='',lastOk=0;
function syncUI(){const b=$('syb');b.dataset.s=!user?'':syncing?'busy':syncErr?'err':'ok';b.textContent=user?(syncing?'Syncing':syncErr?'Sync problem':'Synced'):'Sync';$('sin').hidden=!!user;$('snow').hidden=$('sout').hidden=!user;$('snow').disabled=syncing;
 $('sys').textContent=user?`Signed in as ${user.email}. ${syncing?'Syncing now.':syncErr||(lastOk?'Last synced at '+new Date(lastOk).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+'.':'')}`:'Sign in with the same Google account on your phone and PC. Your scripts, history and audio will then appear on both.'}
async function sync(){if(!cloud||!user)return;if(syncing){again=true;return}if(!navigator.onLine){syncErr='There is no internet connection. Your data is safe on this device and will sync later.';syncUI();return}
 syncing=true;syncErr='';syncUI();const u=user.uid;try{
  for(const x of await db.all())if(!x.owner){x.owner=u;x.dirty=true;await db.put(x)}
  const r=await cloud.pull(u,Math.max(0,+LS.get('since.'+u,0)-10000));
  for(const y of r.out){const l=await db.get(y.id);if(y.deleted){if(l&&!(l.dirty&&l.updated>y.updated)){await db.del(y.id);await db.adel(y.id)}continue}if(l&&l.updated>=y.updated)continue;const inf=JSON.parse(y.info),n={...y,info:inf,over:JSON.parse(y.over||'{}'),owner:u,dirty:false};if(l)await db.adel(y.id);await db.put(n)}
  for(const x of await db.all()){if(x.owner!=u||!x.dirty||(x.wait&&x.wait>Date.now()))continue;
   if(x.deleted){await cloud.delAudio(u,x.id,Math.max(x.parts||0,x.oldParts||0));await cloud.put(u,x.id,{deleted:true,updated:x.updated});await db.del(x.id);await db.adel(x.id);continue}
   const a=await db.aget(x.id);let parts=x.parts||0;if(a?.mix&&!parts){parts=await cloud.putAudio(u,x.id,a.mix)}
   await cloud.put(u,x.id,{title:x.title,script:x.script,over:JSON.stringify(x.over||{}),mood:x.mood,music:x.music,seed:x.seed,mv:x.mv,fv:x.fv,narr:x.narr||'auto',sec:x.sec,info:JSON.stringify(x.info),created:x.created,updated:x.updated,parts});
   const z=await db.get(x.id);if(z&&z.updated==x.updated){z.dirty=false;z.parts=parts;delete z.oldParts;await db.put(z)}}
  if(user?.uid==u){LS.set('since.'+u,r.last);lastOk=Date.now()}
 }catch(e){syncErr=/permission/.test(e.code||'')?'Your account could not open the saved data. Sign out and sign in again.':/exhausted|quota/.test((e.code||'')+e.message)?'The free storage or daily limit is reached. Your data is safe on this device. Try again tomorrow, or delete old audio.':'Sync did not finish. It will try again by itself.';console.warn('sync',e)}
 syncing=false;syncUI();await loadH();if(again){again=false;sync()}}
async function startCloud(){try{cloud=await import('./cloud.js');cloud.watch(async u=>{user=u;if(u){if(uid!=u.uid){uid=u.uid;LS.set('uid',uid);curId=null}syncUI();loadH();sync();seenCloud(u)}else{syncUI();seenOk()}})}catch(e){seenOk()}}
$('sin').onclick=()=>{location.href='signin.html'};$('syb').onclick=()=>{if(user)sync();$('dlg').showModal();refresh()};$('snow').onclick=sync;
$('sout').onclick=async()=>{await cloud.signOut();user=null;syncUI();toast('Signed out. Your data stays on this device.')};
addEventListener('online',()=>sync());document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});setInterval(()=>{if(!document.hidden)sync()},60000);

// ---------- PIN ----------
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function pinHash(p,s){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(s),iterations:150000},k,256))}
const root=document.documentElement;let typed='',chk=false;const pin=()=>{try{return JSON.parse(LS.get('pin','null'))}catch(e){return null}},wait=()=>Math.ceil(((+LS.get('pinw',0))-Date.now())/1000);
function lockNow(){if(!pin())return;$('au').pause();sampA?.pause();for(const d of document.querySelectorAll('dialog[open]'))d.close();typed='';root.classList.add('locked');dots();$('lmsg').textContent='';document.activeElement?.blur()}
function dots(){const n=pin()?.n||4;$('dots').replaceChildren(...Array.from({length:n},(_,i)=>el('i',{className:i<typed.length?'f':''})))}
async function key(k){if(!root.classList.contains('locked')||chk)return;const p=pin();if(!p){root.classList.remove('locked');return}if(wait()>0){$('lmsg').textContent='Too many attempts. Try again in '+wait()+' seconds.';return}
 if(k=='⌫')typed=typed.slice(0,-1);else if(typed.length<p.n)typed+=k;$('lmsg').textContent='';dots();if(typed.length==p.n){chk=true;const ok=await pinHash(typed,p.s)==p.h;chk=false;typed='';if(ok){LS.set('pinf',null);LS.set('pinw',null);root.classList.remove('locked');bgFrame(performance.now(),true);draw()}else{const f=+LS.get('pinf',0)+1;LS.set('pinf',f);if(f%5==0)LS.set('pinw',Date.now()+30000*Math.min(20,f/5));$('lmsg').textContent=f%5==0?'Too many attempts. Try again in '+wait()+' seconds.':'Wrong PIN. Try again.'}dots()}}
for(const k of['1','2','3','4','5','6','7','8','9','','0','⌫']){const b=el('button',{textContent:k,onclick:()=>key(k)});if(!k)b.style.visibility='hidden';if(k=='⌫')b.setAttribute('aria-label','Delete last digit');$('pad').append(b)}
addEventListener('keydown',e=>{if(!root.classList.contains('locked'))return;if(/^\d$/.test(e.key))key(e.key);else if(e.key=='Backspace')key('⌫');else return;e.preventDefault()});
let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(pin()&&!busy&&$('au').paused&&Date.now()-hid>300000)lockNow()});
$('lk').onclick=lockNow;
$('fgt').onclick=()=>{if(LS.get('uid',null)){location.href='signin.html?reset=1';return}const m=$('lmsg');if(m.dataset.c){m.dataset.c='';(async()=>{await dbp;DB?.close();for(const k of Object.keys(localStorage))if(k.startsWith('awaaz.'))localStorage.removeItem(k);indexedDB.deleteDatabase('awaaz');location.reload()})()}else{m.dataset.c='1';m.textContent='You are not signed in to sync. To remove the PIN, the scripts and history on this device must be erased. Select “Forgot PIN” again to erase them.'}};
$('pf').onsubmit=async e=>{e.preventDefault();const a=$('p1').value,b=$('p2').value;if(!/^\d{4,6}$/.test(a))return toast('Use 4 to 6 digits.');if(a!==b)return toast('The two PINs do not match.');const s=hex(crypto.getRandomValues(new Uint8Array(16)));LS.set('pin',JSON.stringify({n:a.length,s,h:await pinHash(a,s)}));$('p1').value=$('p2').value='';refresh();toast('PIN set. This page will ask for it when it opens.')};
$('prem').onclick=()=>{LS.set('pin',null);refresh();toast('PIN removed.')};

// ---------- updates ----------
let newV=null,seenDone=false,waitTry=null;
const newer=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if((x[i]||0)!=(y[i]||0))return(x[i]||0)>(y[i]||0);return false};
async function check(man){try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;const v=(await r.json()).version;if(newer(v,VERSION)){newV=v;if(man)toast('Version '+v+' is ready. Updating now…');apply(man)}else if(man)toast('You have the latest version (v'+VERSION+').')}catch(e){if(man)toast('The update check did not work. Check your internet connection.')}refresh()}
// an update is always installed; it waits only while audio is being created or played
async function apply(man){if(!newV)return;if(busy||(!man&&!$('au').paused)||(!man&&sampA&&!sampA.paused)){clearTimeout(waitTry);waitTry=setTimeout(()=>apply(false),4000);return}
 const k='up.'+newV,t=JSON.parse(LS.get(k,'[]')).filter(x=>Date.now()-x<900000);if(t.length>=2&&!man)return;t.push(Date.now());LS.set(k,JSON.stringify(t));LS.set('src',$('src').value);
 try{const r=await navigator.serviceWorker?.getRegistration();await r?.update();for(const c of await caches.keys())if(c.startsWith('awaaz-app-'))await caches.delete(c)}catch(e){}
 await Promise.all(['index.html','./','app.js','app.css','auto.js','scene.js','engine.js','sw.js'].map(f=>fetch(f,{cache:'reload'}).catch(()=>{})));location.reload()}
$('upd').onclick=()=>check(true);setInterval(()=>check(false),600000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)check(false)});
function news(){$('nt').textContent='What is new in v'+VERSION;$('nl').replaceChildren(...NEWS.map(t=>el('li',{textContent:t,style:'display:list-item;border:0;padding:4px 0'})));$('nl').style.paddingLeft='20px';$('news').showModal()}
$('wn').onclick=()=>{$('dlg').close();news()};
// the update message appears once for each version, also across synced devices
const markSeen=()=>{LS.set('ver',VERSION);if(cloud&&user)cloud.prefs(user.uid,{seen:VERSION}).catch(()=>{})};
const seenOk=()=>{if(seenDone)return;seenDone=true;const old=LS.get('ver',null);if(old&&old!=VERSION){const go=()=>{if(root.classList.contains('locked'))return setTimeout(go,500);news();$('news').addEventListener('close',markSeen,{once:true})};go()}else markSeen()};
async function seenCloud(u){let s='';try{s=(await cloud.prefs(u.uid)).seen||''}catch(e){}if(!seenDone&&s&&!newer(VERSION,s)){seenDone=true;LS.set('ver',VERSION)}else if(!seenDone)seenOk();else if(LS.get('ver','')==VERSION&&(!s||newer(VERSION,s)))markSeen()}
setTimeout(seenOk,6000);

// ---------- settings ----------
function refresh(){const p=pin();$('pst').textContent=p?'A PIN is set. The page locks when it opens and after 5 minutes away.':'Set a PIN to keep other people who use this device out of this page.';$('pset').textContent=p?'Change PIN':'Set PIN';$('prem').hidden=$('lk').hidden=!p;$('ust').textContent='You have v'+VERSION+'. Updates install by themselves.';syncUI()}
$('set').onclick=()=>{refresh();$('dlg').showModal()};
let ip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e;$('inst').hidden=false});addEventListener('appinstalled',()=>{$('inst').hidden=true;toast('Awaaz Studio is installed.')});$('inst').onclick=async()=>{if(!ip)return;ip.prompt();await ip.userChoice;ip=null;$('inst').hidden=true};
if('serviceWorker'in navigator&&location.protocol.startsWith('http')){navigator.serviceWorker.register('sw.js').then(r=>r.update().catch(()=>{})).catch(()=>{});
 if(!crossOriginIsolated&&!sessionStorage.getItem('awaaz.r'))navigator.serviceWorker.ready.then(()=>setTimeout(()=>{if(!busy){sessionStorage.setItem('awaaz.r','1');location.reload()}},300))}
theme(LS.get('theme',matchMedia('(prefers-color-scheme:dark)').matches?'midnight':'forest'));
if(pin())lockNow();else root.classList.remove('locked');
refresh();start();read();loadH();startCloud();check(false);
Object.assign(window,{_a:{get lines(){return lines},get info(){return info},get busy(){return busy},get H(){return H},get user(){return user},get music(){return music()},VERSION}});
