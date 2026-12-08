/* Violin Studio: normalized square difference / McLeod-style pitch estimator. */
(function(root){
'use strict';
function detect(samples,rate){
 const N=Math.min(2048,samples.length), offset=samples.length-N;let mean=0;for(let i=0;i<N;i++)mean+=samples[offset+i];mean/=N;
 const x=new Float32Array(N);let power=0;for(let i=0;i<N;i++){const v=samples[offset+i]-mean;x[i]=v;power+=v*v}const rms=Math.sqrt(power/N);if(rms<.0015)return {hz:0,clarity:0,rms};
 const lo=Math.max(2,Math.floor(rate/3200)),hi=Math.min(N>>1,Math.ceil(rate/170)),a=new Float32Array(hi+2);
 for(let t=0;t<=hi+1;t++){let cross=0,energy=0;for(let i=0;i<N-t;i++){const p=x[i],q=x[i+t];cross+=p*q;energy+=p*p+q*q}a[t]=energy?2*cross/energy:0}
 let peaks=[],negative=false;for(let t=1;t<=hi;t++){if(a[t]<0)negative=true;if(negative&&t>=lo&&a[t]>a[t-1]&&a[t]>=a[t+1]&&a[t]>.67)peaks.push(t)}
 if(!peaks.length)return {hz:0,clarity:0,rms};const max=Math.max(...peaks.map(t=>a[t]));const t=peaks.find(t=>a[t]>=Math.max(.70,max*.92));if(!t)return {hz:0,clarity:max,rms};const den=a[t-1]-2*a[t]+a[t+1],delta=den?Math.max(-.5,Math.min(.5,.5*(a[t-1]-a[t+1])/den)):0;const hz=rate/(t+delta);return {hz,clarity:a[t],rms};
}
function midi(hz,a=440){return 69+12*Math.log2(hz/a)}
function freq(n,a=440){return a*2**((n-69)/12)}
function cents(hz,n,a=440){return 1200*Math.log2(hz/freq(n,a))}
const api={detect,midi,freq,cents};if(typeof module!=='undefined')module.exports=api;else root.ViolinPitch=api;
})(typeof window==='undefined'?globalThis:window);
