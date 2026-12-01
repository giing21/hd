(function(){
  "use strict";
  var G=window.GiingHD;if(!G)return;
  var dom=G.dom,st=G.state,fn=G.fn,MM={off:0,balanced:1,editor_keep:2,ai_upscale:3};
  G.prevHelp={
    draw:function(pGpu,rng){if(!pGpu)return;var m=MM[dom.engineMode.value],mc=G.methods?G.methods.get():{},hdr=(dom.hdrToggle&&dom.hdrToggle.checked)||mc.wdrLocal;pGpu.render({sx:0,sy:0,zoom:1,mode:m!==undefined?m:3,sharp:st.meta.sharpAuto||0.65,keepColor:dom.keepColor.checked,flowAmt:0,flowAlpha:1,nd:parseFloat(dom.ndMode.value)||0,hdr:hdr,split:(parseInt(rng.value,10)||0)/100});},
    grabVideo:function(file,dur,onOk,onDone){
      var tv=document.createElement("video");tv.muted=true;tv.playsInline=true;tv.preload="auto";var u=URL.createObjectURL(file),done=false;
      function fin(ok){if(done)return;done=true;if(ok&&tv.videoWidth>0)onOk(tv,tv.videoWidth,tv.videoHeight);try{tv.pause();tv.removeAttribute("src");tv.load();URL.revokeObjectURL(u);}catch(e){}onDone();}
      tv.onloadeddata=function(){var t=dur>1.5?Math.min(1.5,dur*0.2):0;if(t>0.1){tv.onseeked=function(){fin(true);};tv.currentTime=t;setTimeout(function(){fin(true);},1200);}else fin(true);};
      tv.onerror=function(){fin(false);};tv.src=u;tv.load();
    }
  };
})();
