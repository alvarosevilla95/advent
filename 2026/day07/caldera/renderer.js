// One instance per capsule. A dot is a segment of length zero.
let canvas=$('map'),gl,ctx,program,vbo,viewport,showMesh,wire=false;
// Buffer offsets are in bytes. The CPU cursor (used) counts float32 values.
const STRIDE = 9;
const BYTES = STRIDE * Float32Array.BYTES_PER_ELEMENT;
let floats=new Float32Array(65536),used=0,W,H,ratio,capacity=0;

function shader(type,text){
    const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    return s;
}
function setup(){
    try{
        gl=canvas.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:true});
        if(!gl)throw Error('No WebGL 2 context');
        program=gl.createProgram();
        gl.attachShader(program,shader(gl.VERTEX_SHADER,`#version 300 es
        precision highp float;
        layout(location=0) in vec4 ends;
        layout(location=1) in vec4 color;
        layout(location=2) in float radius;
        uniform vec2 viewport;
        out vec4 rgba;
        out vec3 local;
        out float r;
        void main(){
            vec2 d=ends.zw-ends.xy;
            float len=length(d);
            vec2 u=len>0.0?d/len:vec2(1,0);
            float pad=radius+1.0;
            float x=(gl_VertexID&1)==0?-pad:len+pad;
            float y=(gl_VertexID&2)==0?-pad:pad;
            vec2 pixel=ends.xy+x*u+y*vec2(-u.y,u.x);
            gl_Position=vec4((2.0*pixel/viewport-1.0)*vec2(1,-1),0,1);
            local=vec3(x,y,len);rgba=color;r=radius;
        }`));
        gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`#version 300 es
        precision highp float;
        in vec4 rgba;
        in vec3 local;
        in float r;
        uniform bool showMesh;
        out vec4 frag;
        void main(){
            float d=length(vec2(local.x-clamp(local.x,0.0,local.z),local.y));
            float aa=max(fwidth(d)*0.55,0.25);
            float alpha=rgba.a*(1.0-smoothstep(r-aa,r+aa,d));
            if(showMesh){
                // Distance to the perimeter and the strip's shared diagonal.
                vec2 size=vec2(local.z+2.0*(r+1.0),2.0*(r+1.0));
                vec2 p=local.xy+vec2(r+1.0);
                vec2 border=min(p,size-p);
                float diag=abs(dot(p/size,vec2(1.0))-1.0)/length(1.0/size);
                float edge=min(diag,min(border.x,border.y));
                alpha=rgba.a*(1.0-0.94*smoothstep(0.22,0.72,edge));
            }
            frag=vec4(rgba.rgb*alpha,alpha);
        }`));
        gl.linkProgram(program);
        if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
        gl.useProgram(program);viewport=gl.getUniformLocation(program,'viewport');
        showMesh=gl.getUniformLocation(program,'showMesh');
        vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
        // A divisor of one keeps the same attributes for all four corners.
        for(const [i,n,offset] of [[0,4,0],[1,4,16],[2,1,32]]){
            gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,BYTES,offset);
            gl.vertexAttribDivisor(i,1);
        }
        gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    }catch(err){
        if(gl){console.warn(err.message);const fresh=canvas.cloneNode(false);canvas.replaceWith(fresh);canvas=fresh}
        gl=null;ctx=canvas.getContext('2d');
    }
    $('backend').textContent=gl?'WebGL 2 · instanced':'Canvas 2D · fallback';
}
const palette=new Map();
function mark(a,b,r,color,alpha=1){
    if(!palette.has(color)){const h=parseInt(color.slice(1),16);palette.set(color,[(h>>16)/255,((h>>8)&255)/255,(h&255)/255])}
    if(used+STRIDE>floats.length){const next=new Float32Array(floats.length*2);next.set(floats);floats=next}
    const c=palette.get(color);
    floats[used++]=a.x;floats[used++]=a.y;floats[used++]=b.x;floats[used++]=b.y;
    floats[used++]=c[0];floats[used++]=c[1];floats[used++]=c[2];floats[used++]=alpha;floats[used++]=r;
}
function dot(a,r,color,alpha=1){mark(a,a,r,color,alpha)}
function flush(){
    if(gl){
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(viewport,W,H);
        gl.uniform1i(showMesh,wire?1:0);
        if(used>capacity){capacity=floats.length;gl.bufferData(gl.ARRAY_BUFFER,floats.byteLength,gl.DYNAMIC_DRAW)}
        // Reuse the GPU buffer, uploading only the active prefix.
        gl.bufferSubData(gl.ARRAY_BUFFER,0,floats,0,used);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,used/STRIDE);
    }else{
        ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);ctx.lineCap='round';
        for(let i=0;i<used;i+=STRIDE){
            const [x,y,u,v,r,g,b,a,w]=floats.subarray(i,i+STRIDE);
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
    }
    $('batch').textContent=gl?(used/STRIDE)+' instances · '+(used*4/1024).toFixed(1)+' KiB · 1 graph draw':(used/STRIDE)+' marks · WebGL 2 unavailable';
}
