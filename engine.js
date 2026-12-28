// Awaaz Studio engine: text -> phonemes -> voice, music, effects, mixing. Runs in a worker.
import * as ort from './ort.wasm.min.mjs';
import ESpeak from './espeak-ng.js';
import {Mp3Encoder} from './lamejs.js';
import {baseVoice,loan} from './auto.js';
const VOCAB={";":1,":":2,",":3,".":4,"!":5,"?":6,"—":9,"…":10,"\"":11,"(":12,")":13,"“":14,"”":15," ":16,"̃":17,"ʣ":18,"ʥ":19,"ʦ":20,"ʨ":21,"ᵝ":22,"ꭧ":23,"A":24,"I":25,"O":31,"Q":33,"S":35,"T":36,"W":39,"Y":41,"ᵊ":42,"a":43,"b":44,"c":45,"d":46,"e":47,"f":48,"h":50,"i":51,"j":52,"k":53,"l":54,"m":55,"n":56,"o":57,"p":58,"q":59,"r":60,"s":61,"t":62,"u":63,"v":64,"w":65,"x":66,"y":67,"z":68,"ɑ":69,"ɐ":70,"ɒ":71,"æ":72,"β":75,"ɔ":76,"ɕ":77,"ç":78,"ɖ":80,"ð":81,"ʤ":82,"ə":83,"ɚ":85,"ɛ":86,"ɜ":87,"ɟ":90,"ɡ":92,"ɥ":99,"ɨ":101,"ɪ":102,"ʝ":103,"ɯ":110,"ɰ":111,"ŋ":112,"ɳ":113,"ɲ":114,"ɴ":115,"ø":116,"ɸ":118,"θ":119,"œ":120,"ɹ":123,"ɾ":125,"ɻ":126,"ʁ":128,"ɽ":129,"ʂ":130,"ʃ":131,"ʈ":132,"ʧ":133,"ʊ":135,"ʋ":136,"ʌ":138,"ɣ":139,"ɤ":140,"χ":142,"ʎ":143,"ʒ":147,"ʔ":148,"ˈ":156,"ˌ":157,"ː":158,"ʰ":162,"ʲ":164,"↓":169,"→":171,"↗":172,"↘":173,"ᵻ":177};
const MODEL='https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/onnx/model_quantized.onnx';
const CDN=p=>['https://cdn.jsdelivr.net/npm/'+p,'https://unpkg.com/'+p];
const ORTW=CDN('onnxruntime-web@1.31.1/dist/ort-wasm-simd-threaded.wasm'),ESPW=CDN('espeak-ng@1.0.2/dist/espeak-ng.wasm');
async function saved(urls,min){let c=null;try{c=await caches.open('awaaz-model-v1')}catch(e){}const m=c&&await c.match(urls[0]);if(m)return m.arrayBuffer();
  for(const u of urls)try{const r=await fetch(u,{mode:'cors',credentials:'omit'});if(!r.ok)continue;const b=await r.arrayBuffer();if(b.byteLength<min)continue;if(c)await c.put(urls[0],new Response(b.slice(0))).catch(()=>{});return b}catch(e){}
  throw Error('The voice engine could not be downloaded. Check your internet connection and try again.')}
const SR=48000;
let session=null,espMod=null;const styles={},cache=new Map();
const post=(type,d={},tr=[])=>self.postMessage({type,...d},tr);

// ---------- voices: file, pitch rate, speed, gain ----------
const EN={female:['af_heart',1,1],'female 2':['af_bella',1,1],'british lady':['bf_emma',1,1],male:['am_michael',1,1],'young man':['am_puck',1,1],kid:['af_river',1.24,1],'kid boy':['am_puck',1.42,1],grandpa:['bm_george',.92,.9],giant:['am_fenrir',.84,.92],tiny:['af_bella',1.5,1.02],whisper:['af_nicole',1,1.06],robot:['am_michael',1,.96,'robot']};
const HI={female:['hf_alpha',1,1],'female 2':['hf_beta',1,1],'british lady':['hf_beta',1,1],male:['hm_omega',1,1],'young man':['hm_psi',1,1],kid:['hf_beta',1.24,1],'kid boy':['hm_psi',1.42,1],grandpa:['hm_omega',.9,.9],giant:['hm_omega',.84,.92],tiny:['hf_alpha',1.5,1.02],whisper:['hf_alpha',1,.95,'soft'],robot:['hm_omega',1,.96,'robot']};
const MOOD={happy:[1.04,1.03,1],excited:[1.1,1.05,1.15],sad:[.88,.97,.85],scared:[1.12,1.05,.95],angry:[1.06,.97,1.2],slow:[.82,1,1],fast:[1.2,1,1],loud:[1,1,1.35],bold:[.95,.95,1.3,1],calm:[.9,.99,.9],soft:[.95,1,.65]};

// ---------- phonemes ----------
async function esp(chunks,lang){
  if(!espMod)espMod=await WebAssembly.compile(await saved(ESPW,1.5e7));
  const run=async txt=>{const m=await ESpeak({arguments:['--phonout','o','-q','--ipa=3','-v',lang,txt],print(){},printErr(){},instantiateWasm(imp,ok){WebAssembly.instantiate(espMod,imp).then(i=>ok(i,espMod));return{}}});
    return m.FS.readFile('o',{encoding:'utf8'})};
  const out=[];for(const c of chunks)out.push((await run(c)).replace(/\n+/g,' ').trim());return out}
const E2M=[['t‍ʃ','ʧ'],['d‍ʒ','ʤ'],['a‍ɪ','I'],['a‍ʊ','W'],['e‍ɪ','A'],['ɔ‍ɪ','Y'],['o‍ʊ','O'],['ə‍ʊ','Q'],['ə‍l','ᵊl']];
function mapEN(p,gb){for(const[a,b]of E2M)p=p.split(a).join(b);p=p.replace(/\u200d/g,'').replace(/ʔˌ?n\u0329/g,'tᵊn').replace(/ʔ/g,'t').replace(/e(?!ə)/g,'A').replace(/ʲ/g,'').replace(/ɚ/g,'əɹ').replace(/r/g,'ɹ').replace(/[xç]/g,'k').replace(/ɐ/g,'ə').replace(/ɬ/g,'l').replace(/[\u0303\u0329]/g,'');
  if(gb)return p.replace(/eə/g,'ɛː').replace(/iə/g,'ɪə');
  return p.replace(/ɜːɹ|ɜː/g,'ɜɹ').replace(/ɪə/g,'iə').replace(/ː/g,'').replace(/o(?!ʊ)/g,'ɔ').replace(/ɾ/g,'T')}
function mapHI(p){return p.normalize('NFD').replace(/(^|\s)([ˈˌ]?)i(?=\s|$)/g,'$1$2iː').replace(/a\u200dɪ/g,'I').replace(/a\u200dʊ/g,'W').replace(/d\u200dʒ/g,'ʤ').replace(/t\u200dʃ/g,'ʧ').replace(/\u200d/g,'')}
const SHOUT_OK=/^(USA|UK|TV|PC|AI|CEO|API|URL|PDF|CSV|GST|OTP|ATM|SMS|DIY|FAQ|HR|IT|ID|UPI|USB|GPS|LED|DVD|CD|DJ|VIP|ABC)$/;
async function phonemes(text,gb){
  const hi=/[\u0900-\u097f]/.test(text);
  let t=text.replace(/[’‘]/g,"'").replace(/[“”"«»*_]/g,'').replace(/।|\|/g,'.').replace(/\.{2,}|…/g,'…').replace(/\s[-–—]+\s/g,' — ').replace(/(\d),(?=\d{2,3})/g,'$1').replace(/\s+/g,' ').trim();
  if(hi)t=loan(t);
  if(!hi)t=t.replace(/\b[A-Z]{2,}\b/g,w=>SHOUT_OK.test(w)?w.split('').join(' '):w.toLowerCase());
  const parts=t.split(/((?:[;:,!?—…]|\.(?!\d))+)/),txt=[],idx=[];
  parts.forEach((p,i)=>{if(i%2==0&&/[\p{L}\p{N}]/u.test(p)){idx.push(i);txt.push(p.trim())}});
  const r=await esp(txt,hi?'hi':gb?'en-gb':'en-us');let out='';
  parts.forEach((p,i)=>{if(i%2)out+=p[0]+' ';else{const k=idx.indexOf(i);if(k>=0)out+=r[k].replace(/\([\u200da-z-]+\)/g,'')}});
  out=hi?mapHI(out):mapEN(out,gb);return[...out.replace(/\s+/g,' ').replace(/ ([,.!?;:…])/g,'$1').trim()].filter(c=>c in VOCAB).join('')}

// ---------- model ----------
async function load(){
  if(session)return;
  let c=null;try{c=await caches.open('awaaz-model-v1')}catch(e){}
  let res=c&&await c.match(MODEL),buf;
  if(!res){let r;try{r=await fetch(MODEL,{mode:'cors',credentials:'omit'})}catch(e){throw Error('The voice model could not be downloaded. Check your internet connection and try again.')}
    if(!r.ok)throw Error('The voice model could not be downloaded (error '+r.status+'). Try again after some time.');
    const total=+r.headers.get('content-length')||92361271,rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;post('download',{p:Math.min(1,n/total),mb:n/1e6})}
    const blob=new Blob(ch);if(blob.size<5e7)throw Error('The voice model download was incomplete. Please try again.');
    if(c)try{await c.put(MODEL,new Response(blob))}catch(e){post('note',{text:'This browser could not save the voice model, so it will download again next time.'})}
    buf=await blob.arrayBuffer()}else buf=await res.arrayBuffer();
  post('status',{text:'Starting the voice engine…',p:.02});
  ort.env.wasm.wasmPaths={mjs:new URL('./ort-wasm-simd-threaded.mjs',self.location.href).href,wasm:ORTW[0]};ort.env.wasm.wasmBinary=await saved(ORTW,1.2e7);ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,(h=>h>4?h-1:h)(navigator.hardwareConcurrency||1)):1;ort.env.logLevel='error';
  session=await ort.InferenceSession.create(new Uint8Array(buf),{executionProviders:['wasm'],graphOptimizationLevel:'all'})}
async function style(v){if(!styles[v]){const r=await fetch('./'+v+'.bin');if(!r.ok)throw Error('Voice file missing: '+v+'.bin');styles[v]=new Float32Array(await r.arrayBuffer())}return styles[v]}
async function infer(ph,v,speed){const ids=[0,...[...ph].slice(0,508).map(c=>VOCAB[c]),0],st=await style(v),k=Math.min(509,ids.length-2)*256;
  const f={};for(const n of session.inputNames)f[n]=n=='style'?new ort.Tensor('float32',st.slice(k,k+256),[1,256]):n=='speed'?new ort.Tensor('float32',[speed],[1]):new ort.Tensor('int64',BigInt64Array.from(ids.map(BigInt)),[1,ids.length]);
  const o=await session.run(f);return(o.waveform||o[session.outputNames[0]]).data}
function resample(x,ratio){const n=Math.floor(x.length*ratio),y=new Float32Array(n);for(let i=0;i<n;i++){const p=i/ratio,j=Math.floor(p),f=p-j,a=x[j-1]||0,b=x[j]||0,c=x[j+1]||0,d=x[j+2]||0;y[i]=b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))}return y}
function trim(x){let a=0,b=x.length-1;while(a<b&&Math.abs(x[a])<.006)a++;while(b>a&&Math.abs(x[b])<.006)b--;return x.slice(Math.max(0,a-1600),Math.min(x.length,b+1800))}
// make one spoken line; mult = extra speed used to fit its time slot
async function speak(text,dir,mult=1){
  const hi=/[\u0900-\u097f]/.test(text),d=dir.toLowerCase(),T=hi?HI:EN,name=pickVoice(d),V=T[name];let rate=V[1],sp=V[2]*mult,g=1,drive=0;
  for(const m in MOOD)if(new RegExp('\\b'+m+'\\b').test(d)){sp*=MOOD[m][0];rate*=MOOD[m][1];g*=MOOD[m][2];drive=drive||MOOD[m][3]||0}
  const key=[text,name,rate.toFixed(3),sp.toFixed(3),g,drive].join('|');if(cache.has(key))return cache.get(key);
  await load();const ph=await phonemes(text,V[0][0]=='b');if(!ph)throw Error('This line has no words to speak: "'+text+'"');
  // long text is spoken in pieces, cut at sentence ends
  const pcs=[];let cur='';for(const s of ph.split(/(?<=[.!?…;,]\s)/)){if((cur+s).length>380&&cur){pcs.push(cur);cur=''}cur+=s}pcs.push(cur);
  let all=[];for(const p of pcs){const w=await infer(p.trim(),V[0],Math.min(2,Math.max(.5,sp/rate)));all.push(trim(resample(w,2/rate)))}
  let x=new Float32Array(all.reduce((a,b)=>a+b.length,0)),o=0;for(const a of all){x.set(a,o);o+=a.length}
  if(V[3]=='robot')for(let i=0;i<x.length;i++)x[i]=x[i]*.45+x[i]*Math.sign(Math.sin(2*Math.PI*70*i/SR))*.55;
  if(V[3]=='soft')g*=.6;
  if(drive){let lp=0;const a=1-Math.exp(-2*Math.PI*220/SR);let pk=1e-6;for(const q of x)pk=Math.max(pk,Math.abs(q));for(let i=0;i<x.length;i++){const q=x[i]/pk;lp+=(q-lp)*a;x[i]=Math.tanh((q+lp*.9)*1.8)}}
  let e=0,c=0;for(let i=0;i<x.length;i++)if(Math.abs(x[i])>.01){e+=x[i]*x[i];c++}const k=.12*g/(Math.sqrt(e/(c||1))+1e-6);for(let i=0;i<x.length;i++)x[i]*=k;
  const f=240;for(let i=0;i<f&&i<x.length;i++){x[i]*=i/f;x[x.length-1-i]*=i/f}
  cache.set(key,x);if(cache.size>160)cache.delete(cache.keys().next().value);return x}
const pickVoice=d=>baseVoice(d)||'female';

// ---------- sound effects ----------
const noise=n=>{const x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;return x};
function band(x,lo,hi){const a=Math.exp(-2*Math.PI*hi/SR),b=Math.exp(-2*Math.PI*lo/SR);let p=0,p2=0,q=0;const y=new Float32Array(x.length);for(let i=0;i<x.length;i++){p=(1-a)*x[i]+a*p;p2=(1-a)*p+a*p2;q=(1-b)*p2+b*q;y[i]=p2-q}return y}
const mk=(d,f)=>{const n=Math.floor(d*SR),x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=f(i/SR,i,n);return x},sin=(f,t)=>Math.sin(2*Math.PI*f*t);
const sweep=(d,f0,f1,env)=>{let p=0;return mk(d,t=>{p+=(f0+(f1-f0)*t/d)/SR;return Math.sin(2*Math.PI*p)*env(t/d)})};
const SFX={
 pop:()=>{let p=0;return mk(.12,t=>{p+=(420+5200*t)/SR;return Math.sin(6.2832*p)*Math.exp(-32*t)})},
 boing:()=>{let p=0;return mk(.7,t=>{p+=(190+70*Math.exp(-3*t)*sin(10,t)+60*t)/SR;return(Math.sin(6.2832*p)+.4*Math.sin(12.566*p))*Math.exp(-5*t)*Math.min(1,t/.005)*.7})},
 whoosh:()=>{const z=band(noise(SR*.7),300,3200);return z.map((v,i)=>v*2.6*Math.sin(Math.PI*i/z.length)**2)},
 sneeze:()=>{const n=Math.floor(1.25*SR),a=band(noise(n),500,2600),b=band(noise(n),2200,9000);let p=0;return mk(1.25,(t,i)=>{let v=0;if(t<.42){const k=t/.42;p+=(250+130*k)/SR;const s=2*(p%1)-1;v=a[i]*1.1*k+s*.09*k*(1+.3*sin(7,t))}else if(t>.5){const u=t-.5;v=b[i]*3.4*Math.exp(-u*13)*Math.min(1,u/.006);if(u>.09){const w=u-.09;p+=(430-300*w)/SR;const s=Math.sin(6.2832*p)+.6*Math.sin(12.566*p)+.25*Math.sin(18.85*p);v+=(s*.42+a[i]*1.2)*Math.exp(-w*6)*Math.min(1,w/.015)}}return v})},
 ding:()=>mk(1.2,t=>(sin(1318,t)+.5*sin(2637,t)+.25*sin(3951,t))*Math.exp(-4*t)*.5),
 sparkle:()=>mk(1.2,t=>{let v=0;[1047,1319,1568,2093,2637].forEach((f,k)=>{const u=t-k*.09;if(u>0)v+=sin(f,u)*Math.exp(-7*u)*.35});return v}),
 click:()=>mk(.05,t=>(sin(1800,t)+(Math.random()-.5))*Math.exp(-120*t)*.6),
 thud:()=>{let p=0;return mk(.4,t=>{p+=(50+90*Math.exp(-20*t))/SR;return Math.sin(6.2832*p)*Math.exp(-9*t)*1.1})},
 drum:()=>{const z=band(noise(SR),1200,7000);return mk(1,(t,i)=>{const r=t<.75?(t*22)%1:0;return t<.75?z[i]*(1-r)*1.6*(.3+t):z[i]*2.6*Math.exp(-(t-.75)*12)+sin(70,t)*Math.exp(-(t-.75)*14)*.8})},
 'slide up':()=>sweep(.6,380,1500,k=>Math.sin(Math.PI*k)*.6),'slide down':()=>sweep(.7,1300,260,k=>Math.sin(Math.PI*k)*.6),
 wrong:()=>mk(.6,t=>(Math.sign(sin(t<.28?196:147,t))*.28)*(t>.24&&t<.28?0:1)*Math.min(1,(.6-t)/.05))};
const sfxName=s=>{s=s.toLowerCase();for(const n of Object.keys(SFX).sort((a,b)=>b.length-a.length))if(s.includes(n))return n;if(/achoo|chheenk/.test(s))return'sneeze';if(/bell|correct/.test(s))return'ding';if(/magic|twinkle/.test(s))return'sparkle';if(/spring|bounce/.test(s))return'boing';if(/wind|fly/.test(s))return'whoosh';if(/fall/.test(s))return'slide down';return null};

// ---------- music: written note by note from a seed ----------
const MU={
 funny:{bpm:116,ch:[[48,0],[45,1],[53,0],[55,0]],sc:[0,2,4,7,9],key:72,style:'oompah',lead:'mar',dens:.6},
 happy:{bpm:122,ch:[[48,0],[55,0],[45,1],[53,0]],sc:[0,2,4,7,9],key:72,style:'strum',lead:'bell',dens:.5},
 calm:{bpm:84,ch:[[45,1],[53,0],[48,0],[55,0]],sc:[0,2,4,7,9],key:72,style:'pad',lead:'mar',dens:.32},
 tech:{bpm:104,ch:[[45,1],[41,0],[48,0],[43,0]],sc:[0,2,4,7,9],key:72,style:'pulse',lead:'pluck',dens:.38},
 lullaby:{bpm:72,ch:[[48,0],[53,0],[48,0],[55,0]],sc:[0,2,4,7,9],key:72,style:'arp',lead:'bell',dens:.35},
 suspense:{bpm:92,ch:[[45,1],[46,0],[45,1],[44,0]],sc:[0,3,5,7,10],key:69,style:'tip',lead:'pluck',dens:.35},
 sad:{bpm:66,ch:[[45,1],[41,0],[48,0],[40,1]],sc:[0,3,5,7,10],key:69,style:'pad',lead:'bell',dens:.26},
 epic:{bpm:96,ch:[[45,1],[41,0],[48,0],[43,0]],sc:[0,3,5,7,10],key:69,style:'epic',lead:'pluck',dens:.3},
 adventure:{bpm:128,ch:[[45,1],[53,0],[48,0],[55,0]],sc:[0,2,4,7,9],key:72,style:'drive',lead:'pluck',dens:.45}};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const NC=new Map();
function note(m,d,k){const key=m+k+d.toFixed(3);if(NC.has(key))return NC.get(key);const f=440*2**((m-69)/12),w=2*Math.PI*f;const x=mk(d,t=>{switch(k){
 case'mar':return(Math.sin(w*t)+.35*Math.sin(4*w*t)*Math.exp(-18*t))*Math.exp(-6*t)*Math.min(1,t/.004);
 case'bell':return(Math.sin(w*t)+.4*Math.sin(2.76*w*t)*Math.exp(-6*t)+.2*Math.sin(5.4*w*t)*Math.exp(-12*t))*Math.exp(-3.4*t)*Math.min(1,t/.003);
 case'pluck':{let v=0;for(let h=1;h<6;h++)v+=Math.sin(h*w*t)/h**1.5*Math.exp(-(3+h*1.6)*t);return v*Math.min(1,t/.003)}
 case'bass':return(Math.sin(w*t)+.25*Math.sin(2*w*t))*Math.exp(-3*t)*Math.min(1,t/.008);
 default:return(Math.sin(w*t)+.4*Math.sin(2.003*w*t)+.5*Math.sin(1.004*w*t))*Math.min(1,t/.4)*Math.min(1,Math.max(0,(d-t)/.4))}});
 const fo=Math.min(300,x.length);for(let i=0;i<fo;i++)x[x.length-1-i]*=i/fo;NC.set(key,x);return x}
function music(sec,mood,seed){
  const n=Math.floor(sec*SR),Lc=new Float32Array(n),Rc=new Float32Array(n),M=MU[mood];if(!M)return[Lc,Rc];NC.clear();
  const R=rng(seed*7919+mood.length*131),tr=Math.floor(R()*7)-3,bpm=M.bpm*(.95+R()*.1),q=60/bpm,rot=Math.floor(R()*2)*2;
  const put=(t,x,g,pan=0)=>{let i=Math.floor(t*SR);const l=g*Math.sqrt(.5*(1-pan))*1.41,r=g*Math.sqrt(.5*(1+pan))*1.41;for(let j=0;j<x.length&&i<n;j++,i++){Lc[i]+=x[j]*l;Rc[i]+=x[j]*r}};
  // two short motifs answer each other so the tune is remembered
  const motif=()=>{let p=Math.floor(R()*5),o=[];for(let k=0;k<16;k++)if(R()<M.dens*(k%2?.75:1.15)){p=Math.max(0,Math.min(7,p+Math.floor(R()*5)-2));o.push([k,p])}return o},A=motif(),B=motif(),pit=p=>M.key+tr+12*Math.floor(p/5)+M.sc[p%5];
  const hat=band(noise(Math.floor(.05*SR)),6000,14000).map((v,i)=>v*Math.exp(-i/SR*80)*3),kick=SFX.thud();
  let bar=0;for(let t=0;t<sec;t+=4*q,bar++){const[r0,mi]=M.ch[(bar+rot)%4],r=r0+tr,c=[r+12,r+12+(mi?3:4),r+19];
    if(M.style=='oompah'){for(const b of[0,2])put(t+b*q,note(b?r-5:r,q*1.5,'bass'),.5);for(const b of[1,3])for(const m of c)put(t+b*q,note(m,q,'pluck'),.15,.25)}
    if(M.style=='strum'){put(t,note(r,q*1.6,'bass'),.45);put(t+2*q,note(r,q*1.6,'bass'),.4);for(const b of[0,1,1.5,2.5,3])c.forEach((m,i)=>put(t+b*q+i*.012,note(m,q*1.2,'pluck'),.13,-.25))}
    if(M.style=='pad'||M.style=='pulse')for(const m of c)put(t,note(m,4*q,'pad'),.085,(m%3-1)*.4);
    if(M.style=='pad')put(t,note(r,q*3,'bass'),.4);
    if(M.style=='pulse'){for(let k=0;k<8;k++){put(t+k*q/2,note(r,q*.5,'bass'),.26);put(t+k*q/2,note(c[[0,1,2,1,0,2,1,2][k]]+12,.4,'mar'),.09,k%2?.4:-.4)}for(const b of[0,2])put(t+b*q,kick,.3)}
    if(M.style=='arp'){put(t,note(r,q*3,'bass'),.32);for(let k=0;k<8;k++)put(t+k*q/2,note(c[[0,1,2,1,2,1,0,1][k]]+12,1.2,'bell'),.09,k%2?.35:-.35)}
    if(M.style=='tip')for(let k=0;k<4;k++){put(t+k*q,note(r+(k%2?7:0),q*.6,'bass'),.45);put(t+(k+.5)*q,note(c[k%3],.3,'pluck'),.12,.3)}
    if(M.style=='drive'){for(let k=0;k<8;k++)put(t+k*q/2,note(r+(k%4==3?7:0),q*.6,'bass'),.32);for(const b of[0,1,2,3])put(t+b*q,kick,.38);for(const m of c)put(t,note(m,4*q,'pad'),.07)}
    if(M.style=='epic'){for(let k=0;k<8;k++)put(t+k*q/2,note(r,q*.7,'bass'),k%2?.24:.36);for(const b of[0,1.5,2,3.5])put(t+b*q,kick,.62);for(const m of[...c,c[0]-12])put(t,note(m,4*q,'pad'),.1,(m%3-1)*.4)}
    if(!['pad','arp','epic'].includes(M.style))for(let k=0;k<8;k++)put(t+k*q/2,hat,k%2?.09:.045,.15);
    for(const[k,p]of(bar%4<2?A:B))if((k<8)==(bar%2==0))put(t+(k%8)*q/2,note(pit(p),.9,M.lead),.17,-.1)}
  let pk=1e-6;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(Lc[i]),Math.abs(Rc[i]));
  for(let i=0;i<n;i++){const e=Math.min(1,i/(.25*SR),(n-i)/(1.3*SR))/pk;Lc[i]*=e;Rc[i]*=e}return[Lc,Rc]}

// ---------- build the full track ----------
async function build(job){
  const L=job.lines,kbps=job.kbps||128,talk=L.filter(l=>l.kind=='voice');let end=0,done=0;const clips=[];
  if(talk.length)await load();
  for(let i=0;i<L.length;i++){const l=L[i];if(l.kind!='voice')continue;post('status',{text:`Creating line ${++done} of ${talk.length}…`,p:(done-1)/talk.length});
    const st=l.start==null?end+.18:l.start,next=L.slice(i+1).find(x=>x.kind=='voice'&&x.start!=null),lim=l.end!=null?l.end:(l.start!=null&&next?next.start:null);
    let x=await speak(l.text,l.dir),fit=1;const at=Math.max(st+.04,end?end+.06:0);
    if(lim!=null){const room=lim-at-.05;for(let k=0;k<3&&x.length/SR>room&&fit<1.35;k++){fit=Math.min(1.35,fit*Math.min(1.35,Math.max(1.04,x.length/SR/Math.max(room,.3)*1.02)));x=await speak(l.text,l.dir,fit)}}
    const e=at+x.length/SR,over=lim!=null&&e>lim+.25,late=l.start!=null&&at>l.start+.35;clips.push({i,at,x,name:pickVoice(l.dir.toLowerCase())});end=e;
    post('line',{i:l.id,at,end:e,fit,over,late})}
  let last=end;for(const l of L){if(l.end!=null)last=Math.max(last,l.end);if(l.kind=='sfx'&&l.start!=null)last=Math.max(last,l.start+1)}
  const sec=Math.max(1.5,last+.7),n=Math.floor(sec*SR),v=new Float32Array(n),fx=new Float32Array(n);
  for(const c of clips){const o=Math.floor(c.at*SR);for(let j=0;j<c.x.length&&o+j<n;j++)v[o+j]+=c.x[j]}
  let prev=0;for(let i=0;i<L.length;i++){const l=L[i];if(l.kind=='voice'){const c=clips.find(c=>c.i==i);prev=c?c.at+c.x.length/SR:prev;continue}
    const nm=sfxName(l.text);if(!nm)continue;const x=SFX[nm](),t0=l.start==null?prev:l.start,o=Math.floor(t0*SR);for(let j=0;j<x.length&&o+j<n;j++)fx[o+j]+=x[j]*.34*(job.fxVol??1);post('line',{i:l.id,at:t0,end:t0+x.length/SR,fit:1})}
  post('status',{text:'Composing music and mixing…',p:.97});
  const[ml,mr]=music(sec,job.mood,job.seed);
  // music drops while someone speaks
  const L1=new Float32Array(n),R1=new Float32Array(n);let env=0,duck=0;const kA=1-Math.exp(-1/(.02*SR)),kR=1-Math.exp(-1/(.12*SR)),d1=1-Math.exp(-1/(.09*SR)),d2=1-Math.exp(-1/(.35*SR));
  const mv=job.musicVol*.62,look=Math.floor(.08*SR);
  for(let i=0;i<n;i++){const a=Math.abs(v[Math.min(n-1,i+look)]);env+=(a-env)*(a>env?kA:kR);const w=env>.012?1:0;duck+=(w-duck)*(w>duck?d1:d2);const g=mv*(1-.62*duck);ml[i]*=g;mr[i]*=g;L1[i]=v[i]+fx[i]+ml[i];R1[i]=v[i]+fx[i]+mr[i]}
  const level=(a,b)=>{let s=0,c=0;const B=Math.floor(.4*SR),bl=[];for(let i=0;i+B<=n;i+=B/2){let e=0;for(let j=i;j<i+B;j++)e+=a[j]*a[j]+b[j]*b[j];bl.push(e/B)}const m=Math.max(...bl,1e-9);for(const e of bl)if(e>m*.03){s+=e;c++}return Math.sqrt(s/(c||1))};
  const finish=(a,b,target)=>{const g=target/(level(a,b)+1e-9);for(let i=0;i<n;i++){for(const c of a===b?[a]:[a,b]){const y=c[i]*g,s=Math.abs(y);c[i]=s<.55?y:Math.sign(y)*(.55+.26*Math.tanh((s-.55)/.26))}}};
  const vo=v.slice();finish(L1,R1,.21);if(talk.length)finish(vo,vo,.21);const g=job.mood=='none'?0:1;if(g)finish(ml,mr,.12);
  const peaks=[];const N=900,bs=n/N;for(let k=0;k<N;k++){let p=0;for(let i=Math.floor(k*bs);i<(k+1)*bs;i+=3)p=Math.max(p,Math.abs(vo[i]||0));peaks.push(p)}
  const mix=wav(L1,R1),voice=wav(vo,vo),bgm=g?wav(ml,mr):null;
  post('status',{text:'Saving the audio…',p:.99});const m3={mix:mp3(L1,R1,kbps),voice:mp3(vo,null,96),bgm:g?mp3(ml,mr,112):null};
  post('done',{sec,mix,voice,bgm,m3,peaks:peaks.map(p=>Math.round(p*100)/100),clips:clips.map(c=>({i:L[c.i].id,at:c.at,end:c.at+c.x.length/SR,name:c.name,text:L[c.i].text}))},[mix,voice,...(bgm?[bgm]:[]),...Object.values(m3).filter(Boolean)])}
function mp3(a,b,k){const e=new Mp3Encoder(b?2:1,SR,k),B=1152*20,f=x=>{const o=new Int16Array(x.length);for(let i=0;i<x.length;i++)o[i]=Math.max(-1,Math.min(1,x[i]))*32767;return o},o=[];let n=0;const add=c=>{if(c.length){o.push(new Uint8Array(c));n+=c.length}};for(let i=0;i<a.length;i+=B)add(b?e.encodeBuffer(f(a.subarray(i,i+B)),f(b.subarray(i,i+B))):e.encodeBuffer(f(a.subarray(i,i+B))));add(e.flush());const r=new Uint8Array(n);let p=0;for(const c of o){r.set(c,p);p+=c.length}return r.buffer}
function wav(a,b){const n=a.length,buf=new ArrayBuffer(44+n*4),d=new DataView(buf),s=(o,t)=>{for(let i=0;i<t.length;i++)d.setUint8(o+i,t.charCodeAt(i))};s(0,'RIFF');d.setUint32(4,36+n*4,true);s(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,2,true);d.setUint32(24,SR,true);d.setUint32(28,SR*4,true);d.setUint16(32,4,true);d.setUint16(34,16,true);s(36,'data');d.setUint32(40,n*4,true);const o=new Int16Array(buf,44);for(let i=0;i<n;i++){o[2*i]=Math.max(-1,Math.min(1,a[i]))*32767;o[2*i+1]=Math.max(-1,Math.min(1,b[i]))*32767}return buf}

self.onmessage=async({data:m})=>{try{
  if(m.type=='build')await build(m.job);
  if(m.type=='sample'){post('status',{text:'Creating a voice sample…',p:.5});const x=await speak(m.text,m.dir),b=wav(x,x);post('sample',{wav:b},[b])}
  if(m.type=='sfx'){const x=SFX[m.name]().map(v=>v*.7),b=wav(x,x);post('sample',{wav:b},[b])}
}catch(e){post('error',{text:e.message||String(e)})}};
post('ready',{voices:Object.keys(EN),sfx:Object.keys(SFX),moods:Object.keys(MU)});
