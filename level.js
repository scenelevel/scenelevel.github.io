// Stereo-linked feed-forward control. Each queue slot holds one render quantum.
class Level extends AudioWorkletProcessor {
 constructor(){
  super();this.mode=2;this.trim=1;this.vol=1;this.db=0;this.power=0;this.idx=0;this.tick=0;
  this.port.onmessage=e=>{this.mode=e.data.mode;this.trim=10**(e.data.trim/20)}
 }
 process(inputs,outputs){
  const [l,r]=outputs[0], [a,b=a]=inputs[0], n=l.length,dt=n/sampleRate
  if(!this.q){
   this.q=Array.from({length:1+Math.ceil(.025/dt)},()=>({l:new Float32Array(n),r:new Float32Array(n),peak:0}))
  }
  const q=this.q,m=this.mode,slot=q[this.idx]
  let energy=0,peak=0
  for(let i=0;i<n;i++){
   let u=a?a[i]:0,v=b?b[i]:0
   slot.l[i]=u;slot.r[i]=v;peak=Math.max(peak,Math.abs(u),Math.abs(v));energy+=(u*u+v*v)*.5
  }
  slot.peak=peak;this.idx=(this.idx+1)%q.length
  energy/=n;this.power+=(energy-this.power)*(1-Math.exp(-dt/(energy>this.power?.035:.16)))
  const level=10*Math.log10(this.power+1e-12)
  const target=m===3?-25:-23, strength=[0,.35,.65,.86][m],maxBoost=[0,5,10,15][m]
  let want=Math.min(maxBoost,(target-level)*strength)
  if(level < -46)want*=Math.max(0,(level+58)/12)
  let next=this.db+(want-this.db)*(1-Math.exp(-dt/(m===0?.025:want<this.db?.022:.19)))
  // Schedule a gradual drop that reaches the ceiling before each peak arrives.
  const cap=[1,.80,.56,.34][m]
  for(let j=0;j<q.length;j++){
   const pk=q[(this.idx+j)%q.length].peak
   if(pk>0){
    const limit=20*Math.log10(cap/pk)
    if(limit<this.db)next=Math.min(next,this.db+(limit-this.db)/Math.max(1,j))
    else next=Math.min(next,limit)
   }
  }
  const s=q[this.idx],g0=10**(this.db/20)*this.vol,g1=10**(next/20)*this.trim
  let out=0
  for(let i=0;i<n;i++){
   let gain=Math.min(cap/Math.max(1e-9,s.peak),(g0+(g1-g0)*(i+1)/n))
   l[i]=gain*s.l[i];r[i]=gain*s.r[i];out=Math.max(out,Math.abs(l[i]),Math.abs(r[i]))
  }
  this.db=next;this.vol=this.trim
  this.ip=Math.max(this.ip||0,s.peak);this.op=Math.max(this.op||0,out)
  if(++this.tick*dt>=.05){
   this.port.postMessage([this.ip,this.op,next,(q.length-1)*dt]);this.ip=this.op=this.tick=0
  }
  return true
 }
}
registerProcessor('level',Level)
