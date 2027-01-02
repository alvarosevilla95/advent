// Browser host. Blood owns the scene, instance layout and WebGL command stream.
import {applyGpu} from 'data:text/javascript;base64,__GPU_HOST__';
async function openModule(){
    try{
        return await WebAssembly.instantiate(Uint8Array.from(atob('__WASM__'), c=>c.charCodeAt(0)));
    }catch(error){
        $('backend').textContent='Could not start Blood. Open this file with WebAssembly enabled.';
        throw error;
    }
}
const {instance}=await openModule();
const wasm=instance.exports;
wasm.__wasm_call_ctors();
let canvas=$('map'), ctx, wire=false, W,H,ratio;
let handle=0n, buffer=0, size=0, capacity=0;
function reserve(bytes){
    if(bytes<=size)return;
    if(buffer)wasm.blood_free(buffer,size);
    size=Math.max(bytes,size*2,4096);
    buffer=wasm.blood_alloc(size,16);
}
function loadScene(recording){
    const bytes=new TextEncoder().encode(recording);
    reserve(bytes.length);
    new Uint8Array(wasm.memory.buffer,buffer,bytes.length).set(bytes);
    handle=wasm.caldera_load(handle,buffer,bytes.length);
    if(!handle)throw Error('Blood could not decode the recording');
}
function paint(){
    if(!W||!H)return;
    const draw=()=>wasm.caldera_frame(handle,phase,step,W,H,zoom,panX,panY,ratio,Number(wire),ctx?1:0,capacity,buffer,size,Number(workshop));
    let n=draw();
    if(n>size){reserve(n);n=draw()}
    if(n<4||n>size)throw Error('Invalid Caldera frame size');
    // WASM allocations may replace the memory buffer. Take views only after drawing.
    const memory=wasm.memory.buffer;
    const count=new DataView(memory,buffer,4).getUint32(0,true);
    if(!ctx){
        try{
            const ops=applyGpu(canvas,new Uint8Array(memory,buffer+4,n-4),lost=>{
                capacity=0;
                if(!lost)paint();
            });
            if(ops){
                // A failed shader link still counts as processed BWGL commands.
                if(!capacity){
                    const gl=canvas.getContext('webgl2');
                    if(gl.isContextLost())return;
                    if(!gl.getParameter(gl.CURRENT_PROGRAM))throw Error('No linked Caldera shader');
                }
                const bytes=count*36;
                capacity=Math.max(capacity,bytes);
                $('backend').textContent='WebGL 2 · instanced';
                $('batch').textContent=count+' instances · '+(bytes/1024).toFixed(1)+' KiB · 1 graph draw';
                return;
            }
            if(canvas.dataset.bwGpu!=='none')return; // Context lost, wait for restoration.
        }catch(err){console.warn(err)}
        // A canvas with a WebGL context cannot switch to 2D. Keep the input handlers.
        const fresh=canvas.cloneNode(false);
        for(const k of ['onwheel','onpointerdown','onpointermove','onpointerup','onpointercancel'])fresh[k]=canvas[k];
        canvas.replaceWith(fresh);canvas=fresh;
        ctx=canvas.getContext('2d');
        if(!ctx)throw Error('No Canvas 2D context');
        $('backend').textContent='Canvas 2D · fallback';
        return paint();
    }
    const floats=new Float32Array(memory,buffer+4,count*9);
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);ctx.lineCap='round';
    for(let i=0;i<floats.length;i+=9){
        const [x,y,u,v,r,g,b,a,w]=floats.subarray(i,i+9);
        ctx.fillStyle=ctx.strokeStyle='rgba('+Math.round(r*255)+','+Math.round(g*255)+','+Math.round(b*255)+','+a+')';
        ctx.beginPath();
        if(wire){
            const len=Math.hypot(u-x,v-y),p=w+1;
            ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v-y,u-x));
            ctx.lineWidth=.7;ctx.rect(-p,-p,len+2*p,2*p);
            ctx.moveTo(-p,p);ctx.lineTo(len+p,-p);ctx.stroke();ctx.restore();
        }
        else if(x===u&&y===v){ctx.arc(x,y,w,0,TAU);ctx.fill()}
        else{ctx.lineWidth=2*w;ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
    }
    $('batch').textContent=count+' marks · WebGL 2 unavailable';
}
