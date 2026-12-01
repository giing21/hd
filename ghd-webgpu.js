(function () {
  "use strict";
  var G = window.GiingHD;
  if (!G) return;

  var WGSL =
    "struct U{tx:vec2f,st:vec2f,p1:vec4f,p2:vec4f,p3:vec4f};" +
    "@group(0) @binding(0) var sm:sampler;" +
    "@group(0) @binding(1) var tC:texture_2d<f32>;" +
    "@group(0) @binding(2) var tP:texture_2d<f32>;" +
    "@group(0) @binding(3) var<uniform> u:U;" +
    "struct V{@builtin(position) pos:vec4f,@location(0) uv:vec2f};" +
    "@vertex fn vs(@builtin(vertex_index) i:u32)->V{" +
    "  var p=array<vec2f,4>(vec2f(-1.,-1.),vec2f(1.,-1.),vec2f(-1.,1.),vec2f(1.,1.));" +
    "  var t=array<vec2f,4>(vec2f(0.,1.),vec2f(1.,1.),vec2f(0.,0.),vec2f(1.,0.));" +
    "  var o:V;o.pos=vec4f(p[i],0.,1.);o.uv=t[i];return o;}" +
    "fn luma(c:vec3f)->f32{return dot(c,vec3f(0.2126,0.7152,0.0722));}" +
    "fn softR(c:vec3f)->vec3f{let m=max(c-vec3f(0.92),vec3f(0.));return min(c,vec3f(0.92))+(m/(vec3f(1.)+m*4.5))*0.08;}" +
    "fn aces(x:vec3f)->vec3f{let a=x*1.12;return clamp((a*(2.51*a+vec3f(0.03)))/(a*(2.43*a+vec3f(0.59))+vec3f(0.14)),vec3f(0.),vec3f(1.));}" +
    "@fragment fn fs(v:V)->@location(0) vec4f{" +
    "  let h5=vec3f(0.5);let uv=clamp((v.uv-vec2f(0.5))/u.p1.x+vec2f(0.5)+u.st,vec2f(0.),vec2f(1.));" +
    "  let c0=textureSampleLevel(tC,sm,uv,0.).rgb;let p0=textureSampleLevel(tP,sm,uv,0.).rgb;" +
    "  let n=textureSampleLevel(tC,sm,clamp(uv-vec2f(0.,u.tx.y),vec2f(0.),vec2f(1.)),0.).rgb;" +
    "  let s=textureSampleLevel(tC,sm,clamp(uv+vec2f(0.,u.tx.y),vec2f(0.),vec2f(1.)),0.).rgb;" +
    "  let e=textureSampleLevel(tC,sm,clamp(uv+vec2f(u.tx.x,0.),vec2f(0.),vec2f(1.)),0.).rgb;" +
    "  let w=textureSampleLevel(tC,sm,clamp(uv-vec2f(u.tx.x,0.),vec2f(0.),vec2f(1.)),0.).rgb;" +
    "  let lC=luma(c0);let lN=luma(n);let lS=luma(s);let lE=luma(e);let lW=luma(w);" +
    "  let lMin=min(lC,min(min(lN,lS),min(lE,lW)));let lMax=max(lC,max(max(lN,lS),max(lE,lW)));let lRng=lMax-lMin;" +
    "  var col=c0;" +
    "  if(u.p3.y>0.5 && lRng>max(0.075,lMax*0.16)){" +
    "    let lNW=luma(textureSampleLevel(tC,sm,clamp(uv-u.tx,vec2f(0.),vec2f(1.)),0.).rgb);" +
    "    let lNE=luma(textureSampleLevel(tC,sm,clamp(uv+vec2f(u.tx.x,-u.tx.y),vec2f(0.),vec2f(1.)),0.).rgb);" +
    "    let lSW=luma(textureSampleLevel(tC,sm,clamp(uv+vec2f(-u.tx.x,u.tx.y),vec2f(0.),vec2f(1.)),0.).rgb);" +
    "    let lSE=luma(textureSampleLevel(tC,sm,clamp(uv+u.tx,vec2f(0.),vec2f(1.)),0.).rgb);" +
    "    var dr=vec2f(-((lNW+lNE)-(lSW+lSE)),((lNW+lSW)-(lNE+lSE)));" +
    "    let rcp=1./(min(abs(dr.x),abs(dr.y))+max((lNW+lNE+lSW+lSE)*0.03125,0.0078125));" +
    "    dr=clamp(dr*rcp,vec2f(-1.8),vec2f(1.8))*u.tx;" +
    "    let rA=0.5*(textureSampleLevel(tC,sm,clamp(uv+dr*0.167,vec2f(0.),vec2f(1.)),0.).rgb+textureSampleLevel(tC,sm,clamp(uv-dr*0.167,vec2f(0.),vec2f(1.)),0.).rgb);" +
    "    col=mix(c0,rA,0.42);}" +
    "  if(u.p2.x>0.05 && u.p2.y>0.05 && u.p2.y<0.95){" +
    "    let ix=(lE-lW)*0.5;let iy=(lS-lN)*0.5;let it=lC-luma(p0);" +
    "    let mv=clamp(vec2f(ix,iy)*(-it/(ix*ix+iy*iy+0.02))*u.tx*(2.0*u.p2.x),-u.tx*4.,u.tx*4.);" +
    "    let pw=textureSampleLevel(tP,sm,clamp(uv-mv*u.p2.y,vec2f(0.),vec2f(1.)),0.).rgb;" +
    "    let cw=textureSampleLevel(tC,sm,clamp(uv+mv*(1.-u.p2.y),vec2f(0.),vec2f(1.)),0.).rgb;" +
    "    col=mix(mix(pw,cw,u.p2.y),select(col,p0,u.p2.y<0.5),smoothstep(0.16,0.36,length(pw-cw)));}" +
    "  else if(u.p2.y<0.05){col=p0;}" +
    "  if(u.p3.z>0.5){col=mix(col,aces(col),0.85);col=mix(vec3f(luma(col)),col,1.10);}" +
    "  var effS=select(select(select(0.,0.38,u.p1.y>0.5),0.22,u.p1.y>1.5),clamp(0.42+u.p1.z*0.30,0.42,0.72),u.p1.y>2.5);" +
    "  let hasQ=(u.p2.w>0.5 && u.p3.x>0.01);" +
    "  if(hasQ){effS=select(select(select(max(effS,0.74)+0.18*u.p3.x,max(effS,0.44),u.p2.w<3.5),max(effS,0.54)+0.10*u.p3.x,u.p2.w<2.5),max(effS,0.62)+0.14*u.p3.x,u.p2.w<1.5);}" +
    "  if(effS>0.01){let mn4=min(col,min(min(n,s),min(e,w)));let mx4=max(col,max(max(n,s),max(e,w)));" +
    "    let dY=clamp(luma(col)-(lN+lS+lE+lW)*0.25,-0.085,0.085)*effS*1.25*smoothstep(0.025,0.095,lRng)*(1.-smoothstep(0.42,0.82,lRng)*0.68)*smoothstep(0.04,0.18,lC);" +
    "    col=clamp(col+vec3f(dY),mn4,mx4);}" +
    "  if(u.p2.z>0.01){col=mix(col,p0,u.p2.z*0.26*clamp(length(c0-p0)*3.,0.,1.));let nc=col*(1.-u.p2.z*0.08);col=(nc*(1.+u.p2.z*0.15))/(vec3f(1.)+nc*(u.p2.z*0.20));}" +
    "  col=clamp(col,vec3f(0.),vec3f(1.));" +
    "  if(hasQ){var f=col;if(u.p2.w<1.5){f=softR((col-h5)*1.05+h5);f=mix(vec3f(luma(f)),f,1.10);}else if(u.p2.w<2.5){f=softR((col-h5)*1.06+h5);f=mix(vec3f(luma(f)),f,1.20);}else if(u.p2.w<3.5){f=pow(max(col,vec3f(0.0001)),vec3f(1.11));f=softR((f-h5)*1.10+vec3f(0.49));f=mix(vec3f(luma(f)),f,1.06);}else{f=softR((col-h5)*1.04+h5);f=mix(vec3f(luma(f)),f,1.08);}col=mix(col,clamp(f,vec3f(0.),vec3f(1.)),u.p3.x);}" +
    "  else if(u.p1.y>0.5 && u.p1.w<0.5){col=softR((col-h5)*1.04+h5);col=mix(vec3f(luma(col)),col,1.07);}" +
    "  if(u.p1.y>0.5 || hasQ){let dm=(1.-smoothstep(0.015,0.07,lRng))*(1.-smoothstep(0.22,0.52,lC));let rn=fract(sin(dot(v.uv*997.,vec2f(12.9898,78.233)))*43758.5453);col=clamp(col+vec3f((rn-0.5)*0.0055*dm),vec3f(0.),vec3f(1.));}" +
    "  return vec4f(clamp(col,vec3f(0.),vec3f(1.)),1.);}";

  G.createWebGPU = async function (w, h, onLost) {
    if (!navigator.gpu) return null;
    try {
      var ad = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
      if (!ad) return null;
      var dev = await ad.requestDevice(), closed = false;
      if (dev.lost && onLost) dev.lost.then(function () { if (!closed) onLost(); });
      var c = document.createElement("canvas"); c.width = w; c.height = h;
      var ctx = c.getContext("webgpu"); if (!ctx) { closed = true; dev.destroy(); return null; }
      var fmt = navigator.gpu.getPreferredCanvasFormat();
      ctx.configure({ device: dev, format: fmt, alphaMode: "opaque" });
      var mod = dev.createShaderModule({ code: WGSL });
      var pipe = dev.createRenderPipeline({ layout: "auto", vertex: { module: mod, entryPoint: "vs" }, fragment: { module: mod, entryPoint: "fs", targets: [{ format: fmt }] }, primitive: { topology: "triangle-strip" } });
      var smp = dev.createSampler({ magFilter: "linear", minFilter: "linear" });
      var uBuf = dev.createBuffer({ size: 64, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      var uArr = new Float32Array(16), tA = null, tB = null, bg0 = null, bg1 = null, tw = 0, th = 0, flip = 0, has0 = false;

      function ensureTex(sw, sh) {
        if (tA && tw === sw && th === sh) return;
        if (tA) tA.destroy(); if (tB) tB.destroy();
        tw = sw; th = sh; has0 = false;
        var desc = { size: [sw, sh, 1], format: "rgba8unorm", usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT };
        tA = dev.createTexture(desc); tB = dev.createTexture(desc);
        var ly = pipe.getBindGroupLayout(0);
        bg0 = dev.createBindGroup({ layout: ly, entries: [{ binding: 0, resource: smp }, { binding: 1, resource: tA.createView() }, { binding: 2, resource: tB.createView() }, { binding: 3, resource: { buffer: uBuf } }] });
        bg1 = dev.createBindGroup({ layout: ly, entries: [{ binding: 0, resource: smp }, { binding: 1, resource: tB.createView() }, { binding: 2, resource: tA.createView() }, { binding: 3, resource: { buffer: uBuf } }] });
      }

      return {
        canvas: c, isWebGPU: true,
        upload: function (src) {
          if (closed || !src || (src.readyState !== undefined && src.readyState < 2)) return;
          var sw = src.displayWidth || src.videoWidth || src.width || w, sh = src.displayHeight || src.videoHeight || src.height || h;
          ensureTex(sw, sh);
          if (!has0) { dev.queue.copyExternalImageToTexture({ source: src }, { texture: tA }, [sw, sh]); dev.queue.copyExternalImageToTexture({ source: src }, { texture: tB }, [sw, sh]); flip = 0; has0 = true; return; }
          flip = 1 - flip; dev.queue.copyExternalImageToTexture({ source: src }, { texture: flip ? tB : tA }, [sw, sh]);
        },
        render: function (p) {
          if (closed || !has0) return;
          var f = G.filterState || { id: 0, str: 0 };
          uArr[0] = 1 / w; uArr[1] = 1 / h; uArr[2] = p.sx || 0; uArr[3] = -(p.sy || 0);
          uArr[4] = p.zoom || 1; uArr[5] = p.mode || 0; uArr[6] = p.sharp || 0.55; uArr[7] = p.keepColor ? 1 : 0;
          uArr[8] = p.flowAmt || 0; uArr[9] = p.flowAlpha !== undefined ? p.flowAlpha : 1; uArr[10] = p.nd || 0;
          uArr[11] = p.fltId !== undefined ? p.fltId : (f.id || 0); uArr[12] = p.fltStr !== undefined ? p.fltStr : (f.str || 0);
          uArr[13] = p.aa ? 1 : 0; uArr[14] = p.hdr ? 1 : 0; uArr[15] = 0;
          dev.queue.writeBuffer(uBuf, 0, uArr);
          var enc = dev.createCommandEncoder();
          var rp = enc.beginRenderPass({ colorAttachments: [{ view: ctx.getCurrentTexture().createView(), loadOp: "clear", storeOp: "store" }] });
          rp.setPipeline(pipe); rp.setBindGroup(0, flip ? bg1 : bg0); rp.draw(4); rp.end();
          dev.queue.submit([enc.finish()]);
        },
        destroy: function () {
          closed = true;
          try { if (tA) tA.destroy(); if (tB) tB.destroy(); uBuf.destroy(); dev.destroy(); } catch (e) { }
          c.width = c.height = 1;
        }
      };
    } catch (e) { return null; }
  };
})();
          
