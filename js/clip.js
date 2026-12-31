(function(){
"use strict";
const URL="https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/81fee1e2-f014-457f-8a10-415c6fcdeaee.mp4";
const fast=new Set([45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,79,86,87]);
const clip=window.clip={width:1920,height:1080,fps:24,subdivisions:4,unwarped:[...fast],offsets:[],ready:null,bytes:null,codec:"avc1.641028",description:null,lastFrame:120,sampleCount:181,available:false};
clip.sampleAt=function(frame){let f=Math.max(0,Math.min(120,frame)),sample=0;for(let i=0;i<120;i++){const parts=fast.has(i)?4:1;if(f<=i+1)return sample+(f-i)*parts;sample+=parts}return sample};
function parse(bytes){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),ascii=(p,n)=>String.fromCharCode(...new Uint8Array(bytes.buffer,bytes.byteOffset+p,n));
 const boxes=(start,end)=>{let a=[],p=start;while(p+8<=end){let size=v.getUint32(p),type=ascii(p+4,4),head=8;if(size===1){size=Number(v.getBigUint64(p+8));head=16}else if(size===0)size=end-p;if(size<head||p+size>end)break;a.push({type,data:p+head,end:p+size});p+=size}return a};
 const descend=(list,type)=>{for(const b of list){if(b.type===type)return b;if(["moov","trak","mdia","minf","stbl","edts","dinf"].includes(b.type)){const r=descend(boxes(b.data,b.end),type);if(r)return r}}return null};
 const top=boxes(0,bytes.length),stbl=descend(top,"stbl");if(!stbl)throw Error("MP4 sample table not found");
 const s=boxes(stbl.data,stbl.end),stsz=s.find(x=>x.type==="stsz"),stco=s.find(x=>x.type==="stco")||s.find(x=>x.type==="co64"),stsc=s.find(x=>x.type==="stsc");let avc=null;
 for(let p=4;p<bytes.length-4;p++)if(ascii(p,4)==="avcC"){const size=v.getUint32(p-4);if(size>=12&&p-4+size<=bytes.length){avc={data:p+4,end:p-4+size};break}}
 if(!stsz||!stco||!stsc||!avc)throw Error("Incomplete MP4 index");
 const count=v.getUint32(stsz.data+8),fixed=v.getUint32(stsz.data+4),sizes=[];if(fixed){for(let i=0;i<count;i++)sizes.push(fixed)}else for(let i=0;i<count;i++)sizes.push(v.getUint32(stsz.data+12+i*4));
 const chunks=v.getUint32(stco.data+4),chunkOffsets=[];for(let i=0;i<chunks;i++)chunkOffsets.push(stco.type==="co64"?Number(v.getBigUint64(stco.data+8+i*8)):v.getUint32(stco.data+8+i*4));
 const rules=[],n=v.getUint32(stsc.data+4);for(let i=0;i<n;i++){const p=stsc.data+8+i*12;rules.push({first:v.getUint32(p),per:v.getUint32(p+4)})}
 let sample=0,offsets=[];for(let c=1;c<=chunks&&sample<count;c++){let rule=rules[0];for(const r of rules){if(r.first<=c)rule=r;else break}let pos=chunkOffsets[c-1];for(let j=0;j<rule.per&&sample<count;j++){offsets.push(pos);pos+=sizes[sample++]}}
 if(offsets.length!==count)throw Error("Sample index count mismatch");offsets.push(offsets.at(-1)+sizes[count-1]);const d=bytes.slice(avc.data,avc.end),hex=x=>x.toString(16).padStart(2,"0");
 return{offsets,description:d,codec:"avc1."+hex(d[1])+hex(d[2])+hex(d[3]),count};
}
clip.ready=fetch(URL,{mode:"cors"}).then(r=>{if(!r.ok)throw Error("Film download failed: "+r.status);return r.arrayBuffer()}).then(buf=>{clip.bytes=new Uint8Array(buf);const x=parse(clip.bytes);clip.offsets=x.offsets;clip.description=x.description;clip.codec=x.codec;clip.sampleCount=x.count;if(x.count!==181)console.warn("Unexpected encoded sample count",x.count);clip.available=true;dispatchEvent(new Event("clipready"));return clip}).catch(err=>{clip.error=err;clip.available=false;dispatchEvent(new Event("cliperror"));return clip});
})();