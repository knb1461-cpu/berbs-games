// A thin layer over WebGL 2. Everything it makes remembers how it was made, so a lost graphics context can be rebuilt.
export class GPU{
  constructor(canvas){
    this.canvas=canvas;this.all=new Set();this.lost=false;this.onlost=this.onback=null;this.calls=0;this.tris=0;this.left=0;
    const gl=this.gl=canvas.getContext('webgl2',{alpha:false,antialias:true,depth:true,stencil:true,powerPreference:'high-performance'});
    if(!gl)throw new Error('no-webgl2');
    this.start();
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true;this.onlost&&this.onlost()});
    canvas.addEventListener('webglcontextrestored',()=>{this.lost=false;this.start();for(const r of this.all)r.make();this.onback&&this.onback()});
  }
  start(){
    const gl=this.gl;this.aniso=gl.getExtension('EXT_texture_filter_anisotropic');this.maxAniso=this.aniso?gl.getParameter(this.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1;
    this.side=gl.getExtension('KHR_parallel_shader_compile');gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.depthFunc(gl.LEQUAL);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);this.program=null;this.blendMode='';this.units=[];
  }
  name(){const gl=this.gl,e=gl.getExtension('WEBGL_debug_renderer_info');return e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}
  // Is this program translated? Asking does not wait for it.
  finished(p){return !this.side||this.gl.isContextLost()||!!this.gl.getProgramParameter(p.id,this.side.COMPLETION_STATUS_KHR)}
  keep(r){this.all.add(r);r.make();return r}
  drop(r){if(!r)return;this.all.delete(r);if(!this.lost)r.free()}
  // off, mix (see-through), add (light), darken (shadow), glass (color already multiplied with its opacity)
  blend(mode){
    if(mode===this.blendMode)return;const gl=this.gl;this.blendMode=mode;
    if(mode==='off'){gl.disable(gl.BLEND);gl.depthMask(true);return}
    gl.enable(gl.BLEND);gl.depthMask(false);
    if(mode==='mix')gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);else if(mode==='add')gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
    else if(mode==='darken')gl.blendFunc(gl.ZERO,gl.SRC_COLOR);else gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  }
  bind(unit,texture){const gl=this.gl;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(texture.target,texture.id)}
}

export class Program{
  constructor(gpu,name,vs,fs){this.gpu=gpu;this.name=name;this.vs=vs;this.fs=fs;gpu.keep(this)}
  make(){
    const gl=this.gpu.gl,part=(type,text)=>{const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler3D;precision highp sampler2DShadow;\n'+text);gl.compileShader(s);return s};
    const a=part(gl.VERTEX_SHADER,this.vs),b=part(gl.FRAGMENT_SHADER,this.fs),p=this.id=gl.createProgram();
    gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);this.parts=[a,b];this.set=null;
  }
  // Compiling runs in the background on most computers. Asking for the result waits for it, so that happens at the first use.
  ready(){
    if(this.set)return;const gl=this.gpu.gl,p=this.id;
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost()){const why=this.parts.map(s=>gl.getShaderInfoLog(s)).join('\n')+gl.getProgramInfoLog(p);throw new Error('shader '+this.name+': '+why)}
    const block=gl.getUniformBlockIndex(p,'Frame');if(block!==gl.INVALID_INDEX)gl.uniformBlockBinding(p,block,0);
    this.set={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);let unit=0;
    for(let i=0;i<n;i++){
      const u=gl.getActiveUniform(p,i);if(!u)continue;const name=u.name.replace('[0]',''),at=gl.getUniformLocation(p,u.name),list=u.size>1;
      const f={[gl.FLOAT]:v=>list?gl.uniform1fv(at,v):gl.uniform1f(at,v),[gl.INT]:v=>list?gl.uniform1iv(at,v):gl.uniform1i(at,v),[gl.BOOL]:v=>gl.uniform1i(at,v?1:0),
        [gl.FLOAT_VEC2]:v=>gl.uniform2fv(at,v),[gl.FLOAT_VEC3]:v=>gl.uniform3fv(at,v),[gl.FLOAT_VEC4]:v=>gl.uniform4fv(at,v),[gl.FLOAT_MAT3]:v=>gl.uniformMatrix3fv(at,false,v),[gl.FLOAT_MAT4]:v=>gl.uniformMatrix4fv(at,false,v)}[u.type];
      if(f)this.set[name]=f;else{const k=unit++;gl.useProgram(p);this.gpu.program=p;gl.uniform1i(at,k);this.set[name]=t=>this.gpu.bind(k,t)}
    }
  }
  use(values){this.ready();const g=this.gpu;if(g.program!==this.id){g.program=this.id;g.gl.useProgram(this.id)}if(values)this.with(values);return this}
  with(values){const s=this.set;for(const k in values){const f=s[k];if(f)f(values[k])}return this}
  free(){const gl=this.gpu.gl;gl.deleteProgram(this.id);this.parts.forEach(s=>gl.deleteShader(s))}
}

// layout: [[place, how many numbers, type, normalized, whole number], …] in one tightly packed buffer
const SIZES={float:4,byte:1,ubyte:1,short:2,ushort:2};
export class Shape{
  constructor(gpu,{layout,data,index=null,moving=false,each=null,mode='tris',room=0}){Object.assign(this,{gpu,layout,data,index,moving,each,mode,room});this.count=index?index.length:0;gpu.keep(this)}
  make(){
    const gl=this.gpu.gl,put=(layout,step)=>{
      const types={float:gl.FLOAT,byte:gl.BYTE,ubyte:gl.UNSIGNED_BYTE,short:gl.SHORT,ushort:gl.UNSIGNED_SHORT},stride=layout.reduce((s,l)=>s+l[1]*SIZES[l[2]],0);let at=0;
      for(const [place,n,type,norm,whole] of layout){gl.enableVertexAttribArray(place);if(whole)gl.vertexAttribIPointer(place,n,types[type],stride,at);else gl.vertexAttribPointer(place,n,types[type],!!norm,stride,at);if(step)gl.vertexAttribDivisor(place,step);at+=n*SIZES[type]}
      return stride;
    };
    this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);this.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);
    if(this.data)gl.bufferData(gl.ARRAY_BUFFER,this.data,this.moving?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);else gl.bufferData(gl.ARRAY_BUFFER,this.room,gl.DYNAMIC_DRAW);
    this.stride=put(this.layout,0);if(!this.index)this.count=this.data?this.data.byteLength/this.stride:0;
    if(this.index){this.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,this.index,gl.STATIC_DRAW)}
    if(this.each){this.eb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.eb);gl.bufferData(gl.ARRAY_BUFFER,this.each.room,gl.DYNAMIC_DRAW);put(this.each.layout,1)}
    gl.bindVertexArray(null);
  }
  fill(array,n=array.length){const gl=this.gpu.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,array,0,n)}
  fillEach(array,n=array.length){const gl=this.gpu.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.eb);gl.bufferSubData(gl.ARRAY_BUFFER,0,array,0,n)}
  draw(count=this.count,from=0,copies=0){
    if(!count)return;const gl=this.gpu.gl,mode=this.mode==='strip'?gl.TRIANGLE_STRIP:gl.TRIANGLES;gl.bindVertexArray(this.vao);this.gpu.calls++;this.gpu.tris+=count/3*(copies||1);
    if(this.index){const big=this.index.BYTES_PER_ELEMENT===4,type=big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,at=from*(big?4:2);if(copies)gl.drawElementsInstanced(mode,count,type,at,copies);else gl.drawElements(mode,count,type,at)}
    else if(copies)gl.drawArraysInstanced(mode,from,count,copies);else gl.drawArrays(mode,from,count);
  }
  free(){const gl=this.gpu.gl;gl.deleteVertexArray(this.vao);for(const b of [this.vb,this.ib,this.eb])if(b)gl.deleteBuffer(b)}
}

// kind: '2d', 'array', '3d', 'cube', 'depth'. fill(gl, target) puts the pixels in, or source gives them.
export class Texture{
  constructor(gpu,o){this.gpu=gpu;Object.assign(this,{kind:'2d',w:1,h:1,d:1,repeat:false,mips:true,smooth:true,srgb:false,aniso:true,source:null},o);const gl=gpu.gl;this.target={array:gl.TEXTURE_2D_ARRAY,'3d':gl.TEXTURE_3D,cube:gl.TEXTURE_CUBE_MAP}[this.kind]||gl.TEXTURE_2D;gpu.keep(this)}
  make(){
    const gl=this.gpu.gl,t=this.target,wrap=this.repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;this.id=gl.createTexture();gl.bindTexture(t,this.id);this.levels=this.mips?Math.floor(Math.log2(Math.max(this.w,this.h)))+1:1;
    const inside=this.kind==='depth'?gl.DEPTH_COMPONENT24:this.srgb?gl.SRGB8_ALPHA8:gl.RGBA8;
    if(this.kind==='array'||this.kind==='3d')gl.texStorage3D(t,this.levels,inside,this.w,this.h,this.d);else if(!this.plain)gl.texStorage2D(t,this.levels,inside,this.w,this.h);
    gl.texParameteri(t,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(t,gl.TEXTURE_WRAP_T,wrap);if(this.kind==='3d')gl.texParameteri(t,gl.TEXTURE_WRAP_R,wrap);
    gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,this.smooth?gl.LINEAR:gl.NEAREST);gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,this.mips?gl.LINEAR_MIPMAP_LINEAR:this.smooth?gl.LINEAR:gl.NEAREST);
    if(this.kind==='depth'){gl.texParameteri(t,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(t,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)}
    if(this.aniso&&this.mips&&this.gpu.aniso&&this.kind!=='3d'&&this.kind!=='cube')gl.texParameterf(t,this.gpu.aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,this.gpu.maxAniso));
    if(this.source)this.put(this.source);
  }
  // A canvas, or raw bytes. For an array: a list with one entry per layer.
  put(source){
    const gl=this.gpu.gl,t=this.target;this.source=source;gl.bindTexture(t,this.id);
    if(this.kind==='array')source.forEach((s,i)=>s&&(s.data||s.BYTES_PER_ELEMENT?gl.texSubImage3D(t,0,0,0,i,this.w,this.h,1,gl.RGBA,gl.UNSIGNED_BYTE,s.data||s):gl.texSubImage3D(t,0,0,0,i,this.w,this.h,1,gl.RGBA,gl.UNSIGNED_BYTE,s)));
    else if(this.kind==='3d')gl.texSubImage3D(t,0,0,0,0,this.w,this.h,this.d,gl.RGBA,gl.UNSIGNED_BYTE,source);
    else if(source.BYTES_PER_ELEMENT)gl.texSubImage2D(t,0,0,0,this.w,this.h,gl.RGBA,gl.UNSIGNED_BYTE,source);
    else gl.texSubImage2D(t,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,source);
    if(this.mips)gl.generateMipmap(t);return this;
  }
  mip(){const gl=this.gpu.gl;gl.bindTexture(this.target,this.id);gl.generateMipmap(this.target)}
  free(){this.gpu.gl.deleteTexture(this.id)}
}

// Something to draw into: a picture, one side of a cube, or only depth (for shadows).
export class Target{
  constructor(gpu,{color=null,depth=null,w,h,plain=false}){Object.assign(this,{gpu,color,depth,w,h,plain});gpu.keep(this)}   // plain: only color
  make(){
    const gl=this.gpu.gl;this.id=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.id);
    if(this.depth)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.depth.id,0);
    else if(!this.plain){this.rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,this.rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,this.w,this.h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.rb)}
    if(this.color&&this.color.kind!=='cube')gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.color.id,0);
    if(!this.color){gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  begin(face=-1){const gl=this.gpu.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,this.id);if(face>=0)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+face,this.color.id,0);gl.viewport(0,0,this.w,this.h)}
  end(){const gl=this.gpu.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  free(){const gl=this.gpu.gl;gl.deleteFramebuffer(this.id);if(this.rb)gl.deleteRenderbuffer(this.rb)}
}
