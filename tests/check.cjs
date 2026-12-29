// Run from the root with Node.js and FFmpeg. Nothing is downloaded.
const fs = require('node:fs')
const {execFileSync} = require('node:child_process')
const html = fs.readFileSync('index.html','utf8')
const clip = Buffer.from(html.match(/const MP3='([^']+)'/)[1],'base64')
const samples = execFileSync('ffmpeg',['-v','error','-i','pipe:0','-ar','48000','-ac','1','-f','f32le','pipe:1'],{input:clip,maxBuffer:5000000})
global.sampleRate=48000
global.AudioWorkletProcessor=class{constructor(){this.port={postMessage(){}}}}
global.registerProcessor=(_,cls)=>global.Engine=cls
require('../level.js')
const x=new Float32Array(samples.buffer,samples.byteOffset,samples.length/4)
if(x.length<48000*10)throw Error('Incomplete demo')
for(let m=0;m<4;m++){
 const a=new Engine();a.mode=m;const y=new Float32Array(x.length+4096)
 for(let i=0;i+128<=y.length;i+=128){let z=new Float32Array(128);z.set(x.subarray(i,i+128));a.process([[z]],[[y.subarray(i,i+128),new Float32Array(128)]])}
 const output=y.slice((a.q.length-1)*128)
 const rms=(s,t)=>10*Math.log10(output.slice(s*48000,t*48000).reduce((v,j)=>v+j*j,0)/((t-s)*48000))
 console.log(m,'speech, impact, gap, return, peak',...[rms(.25,3.75),rms(4,4.5),rms(4,4.5)-rms(.25,3.75),rms(7,9.85),20*Math.log10(output.reduce((v,j)=>Math.max(v,Math.abs(j)),0))].map(x=>x.toFixed(2)))
 if(Math.abs(rms(4,4.5)-rms(.25,3.75)-[24.85,17.05,10.36,5.32][m])>.15)throw Error('Unexpected volume jump')
 if(!m&&!x.every((v,i)=>output[i]===v))throw Error('bypass')
}
for(const sr of [32000,44100,48000,96000]){
 global.sampleRate=sr
 for(let mode=0;mode<4;mode++){
 let a=new Engine();a.mode=mode
 for(let k=0;k<2500;k++){
 const left=new Float32Array(128),right=new Float32Array(128),l=new Float32Array(128),r=new Float32Array(128)
 if(k<350||k>1500)for(let j=0;j<128;j++)left[j]=.012*Math.sin((128*k+j)*.07)
 if(k===350||k===1550)left[0]=1
 for(let i=0;i<128;i++)right[i]=-.5*left[i]
 a.process([[left,right]],[[l,r]])
 if(!l.every((v,i)=>Number.isFinite(v)&&Math.abs(v)<=[1,.8,.56,.34][mode]+1e-6&&r[i]===-.5*v&&(k<600||k>1400||v===0)))throw Error('peak, stereo or silence')
 }
 }
 console.log('passed',sr)
}
