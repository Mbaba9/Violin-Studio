/* Violin Studio: real solo violin, VSCO 2 CE (CC0 1.0), pinned upstream recordings.
   Original stereo WAVs are loaded on demand, decoded locally, and cached when permitted. */
(function(root){
'use strict';
const base='https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Solo%20Violin/Arco%20Vib/';
const roots=[55,57,60,64,67,69,72,76,79,81,84,88,91,93,96];
const names=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const cacheName='violin-samples-v1',buffers=new Map(),jobs=new Map();
const nearest=n=>roots.reduce((a,b)=>Math.abs(b-n)<Math.abs(a-n)?b:a,roots[0]);
const key=(n,voice)=>voice+':'+nearest(n);
const url=(n,voice)=>base+'LLVln_ArcoVib_'+names[n%12]+(Math.floor(n/12)-1)+'_'+(voice==='concert'?'f':'p')+'.wav';
function decode(ctx,bytes){return new Promise((resolve,reject)=>{try{const p=ctx.decodeAudioData(bytes,resolve,reject);if(p&&p.then)p.then(resolve,reject)}catch(e){reject(e)}})}
function analyze(buffer,n){
 const rate=buffer.sampleRate,x=buffer.getChannelData(0),win=Math.max(1,Math.floor(rate*.01));let maxRms=0,offset=0;
 for(let i=0;i<Math.min(x.length,rate*2);i+=win){let e=0;for(let j=i;j<Math.min(i+win,x.length);j++)e+=x[j]*x[j];maxRms=Math.max(maxRms,Math.sqrt(e/win))}
 for(let i=0;i<Math.min(x.length-win,rate*.6);i+=win){let e=0;for(let j=i;j<i+win;j++)e+=x[j]*x[j];if(Math.sqrt(e/win)>Math.max(.0005,maxRms*.045)){offset=Math.max(0,i/rate-.025);break}}
 const pitches=[];if(root.ViolinPitch){for(let i=0;i<9;i++){let start=Math.round((offset+.45+i*.17)*rate);if(start+2048>x.length)break;const p=root.ViolinPitch.detect(x.subarray(start,start+2048),rate);if(p.hz>0&&p.clarity>.78){const v=69+12*Math.log2(p.hz/440);if(Math.abs(v-n)<1.6)pitches.push(v)}}}
 pitches.sort((a,b)=>a-b);const actual=pitches.length>=5?pitches[Math.floor(pitches.length/2)]:n;
 // Normalize only broadly; retain real dynamics and natural vibrato. Avoid amplifying silence.
 let energy=0,count=0,peak=0;for(let c=0;c<buffer.numberOfChannels;c++){const a=buffer.getChannelData(c);for(let i=0;i<a.length;i+=4){peak=Math.max(peak,Math.abs(a[i]));if(i>rate*(offset+.25)&&i<rate*Math.min(buffer.duration-.3,offset+2)){energy+=a[i]*a[i];count++}}}
 const rms=Math.sqrt(energy/Math.max(1,count));const gain=Math.min(3,.72/Math.max(.01,peak),.15/Math.max(.01,rms));
 return {buffer,offset,actual,gain};
}
async function load(ctx,n,voice){
 const r=nearest(n),k=key(n,voice);if(buffers.has(k))return buffers.get(k);if(jobs.has(k))return jobs.get(k);
 const p=(async()=>{const address=url(r,voice);let c=null,response=null,network=false;
  try{if(root.caches){c=await root.caches.open(cacheName);response=await c.match(address)}}catch{}
  if(!response){const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),30000);try{response=await fetch(address,{mode:'cors',signal:controller.signal,cache:'force-cache'});if(!response.ok)throw Error('HTTP '+response.status);const clone=response.clone();const b=await decode(ctx,await response.arrayBuffer());if(!b.duration||b.duration<.3)throw Error('Ungültiges Sample');const result=analyze(b,r);buffers.set(k,result);if(c)try{await c.put(address,clone)}catch{}return result}finally{clearTimeout(timeout)}}
  try{const b=await decode(ctx,await response.arrayBuffer());const result=analyze(b,r);buffers.set(k,result);return result}catch(e){try{await c?.delete(address)}catch{}throw e}
 })().catch(e=>{throw Error('Violinen-Sample '+names[r%12]+(Math.floor(r/12)-1)+' konnte nicht geladen werden: '+e.message)}).finally(()=>jobs.delete(k));jobs.set(k,p);return p
}
async function prepare(ctx,notes,voice,progress=()=>{},active=()=>true){
 if(voice==='reference')return true;
 const list=[...new Set(notes.filter(Number.isFinite).map(nearest))];let cursor=0,done=0;
 const workers=Array.from({length:Math.min(3,list.length)},async()=>{while(cursor<list.length&&active()){const n=list[cursor++];await load(ctx,n,voice);done++;if(active())progress(done,list.length)}});await Promise.all(workers);return active()
}
function play(ctx,n,seconds,voice,a4,volume){
 const item=buffers.get(key(n,voice));if(!item)throw Error('Violinen-Sample nicht vorbereitet.');
 const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=item.buffer;const rate=2**((n-item.actual)/12)*a4/440;src.playbackRate.value=rate;
 const start=ctx.currentTime+.012,d=Math.max(.045,seconds),release=Math.min(.14,Math.max(.035,d*.25)),end=start+d;
 const level=item.gain*Math.max(0,Math.min(1,volume))*(voice==='concert'?.88:.76);
 const attack=Math.min(.025,d*.24);
 // Most recordings sustain for several seconds. Loop only if requested duration exceeds the recorded sustain.
 const safeEnd=item.buffer.duration-.35;
 if(item.offset+(d+release)*rate>safeEnd&&safeEnd>item.offset+1.6){src.loop=true;src.loopStart=item.offset+.65;src.loopEnd=safeEnd-.12}
 g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(level,start+attack);g.gain.setValueAtTime(level,Math.max(start+attack,end-release*.25));g.gain.linearRampToValueAtTime(0,end+release);
 src.connect(g);g.connect(ctx.destination);src.start(start,item.offset);src.stop(end+release+.015);
 const handle={stop(){try{src.stop()}catch{}},onended:null};src.onended=()=>{src.disconnect();g.disconnect();handle.onended?.()};return handle
}
root.ViolinSampler={prepare,play,nearest,url,roots:roots.slice()};
})(typeof window==='undefined'?globalThis:window);
