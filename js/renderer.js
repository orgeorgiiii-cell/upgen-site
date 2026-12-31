/* Frame-by-frame WebCodecs renderer; native video remains the compatibility fallback. */
(function(){
"use strict";const c=window.clip,video=document.querySelector(".film"),canvas=document.querySelector(".film-canvas");let ctx=null,decoder=null,frames=new Map(),busy=false,queue=[],wanted=0,failed=false;
function fallback(){failed=true;if(canvas)canvas.style.display="none";if(video)video.style.display="block"}
function init(){if(!("VideoDecoder"in window)||!("EncodedVideoChunk"in window)||location.protocol==="file:")return fallback();ctx=canvas.getContext("2d",{alpha:false});if(!ctx)return fallback();
try{decoder=new VideoDecoder({output(frame){frames.set(Math.round(frame.timestamp*c.fps/1e6),frame);trim();draw(wanted);pump()},error:fallback});decoder.configure({codec:c.codec,description:c.description,optimizeForLatency:true});pump()}catch(e){fallback()}}
function trim(){for(const [k,f] of frames){if(Math.abs(k-wanted)>4){f.close();frames.delete(k)}}}
function draw(n){const f=frames.get(n);if(!f||failed)return;ctx.drawImage(f,0,0,1920,1080);canvas.style.display="block";video.style.display="none"}
function pump(){if(!decoder||failed||busy||!queue.length)return;const n=queue.shift();if(frames.has(n)){pump();return}if(!c.bytes||!c.offsets[n+1])return;busy=true;try{const bytes=c.bytes.slice(c.offsets[n],c.offsets[n+1]);decoder.decode(new EncodedVideoChunk({type:"key",timestamp:Math.round(n*1e6/c.fps),data:bytes}));setTimeout(()=>{busy=false;pump()},80)}catch(e){busy=false;fallback()}}
function requestFrame(n){if(!c.available||failed)return;wanted=Math.max(0,Math.min(c.lastFrame,Math.round(n)));if(frames.has(wanted)){draw(wanted);return}const lo=Math.floor(wanted),hi=Math.ceil(wanted);queue=[...new Set([lo,hi,...(wanted+1<=c.lastFrame?[wanted+1]:[]),...(wanted-1>=0?[wanted-1]:[])])].filter(x=>!frames.has(x));pump()}
window.BellacorteRenderer={requestFrame,get ready(){return !!decoder&&!failed}};c.ready.then(()=>{if(c.available)init();else fallback()});
})();