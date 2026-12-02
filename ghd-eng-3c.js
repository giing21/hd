(function(){
  "use strict";
  var G=window.GiingHD;if(!G||!G.dom)return;
  G.engHelp=G.engHelp||{};
  var dom=G.dom,st=G.state,fn=G.fn;
  function tr(i,e){return G.i18n?G.i18n.t(i,e):i;}
  G.engHelp.finish=async function(opt){
    var mux=opt.mux,pg=opt.pg,d=opt.d,fps=opt.fps,idx=opt.idx,wall0=opt.wall0,gpu=opt.gpu,usedOff=opt.usedOff,aud=opt.aud,mCfg=opt.mCfg;
    mux.finalize();if(pg.flushSwap)await pg.flushSwap();
    var tot=pg.size(),swMB=pg.swappedMB?pg.swappedMB():0,fsRes=G.fastStartBlob?await G.fastStartBlob(pg):{blob:pg.toBlob(),fast:false},blob=fsRes.blob;
    var df=Math.max(st.meta.dur||0,idx/fps,0.1),totW=(performance.now()-wall0)/1000;if(G.guard)G.guard.finish(true,false);
    if(G.liveAI&&G.liveAI.learnRender)G.liveAI.learnRender(d.w,d.h,fps,df,totW);
    setTimeout(function(){
      st.resultUrl=URL.createObjectURL(blob);var dt=new Date(),tg=(dt.getHours()<10?"0":"")+dt.getHours()+(dt.getMinutes()<10?"0":"")+dt.getMinutes();
      var wm="giing.mobie.in_"+(mCfg.iosTikTok?"TikTok_iOS_":"HD_")+Math.min(d.w,d.h)+"p_"+fps+"fps_"+tg+".mp4";
      fn.progress(100,fn.fmtDur(totW)+" • "+tr("Selesai","Done"));dom.resOrigSize.textContent=fn.bytes(st.file.size);dom.resNewSize.textContent=fn.bytes(blob.size);
      dom.resSpec.textContent=(idx/df).toFixed(1)+" FPS • "+d.w+"x"+d.h+" • "+((tot*8)/(df*1e6)).toFixed(1)+"M";
      dom.resFormat.textContent=(gpu.isWebGPU?"WebGPU":(usedOff?"Turbo":"RT"))+(swMB>0?" • VRAM "+swMB+"M":"")+" • "+(aud.cfg?aud.cfg.label:"Mute")+" • "+fn.fmtDur(totW);
      dom.downloadBtn.href=st.resultUrl;dom.downloadBtn.download=wm;dom.downloadBtn.style.cssText="overflow-wrap:anywhere;word-break:break-word;line-height:1.35;";
      dom.downloadBtn.innerHTML='Download MP4 HD ('+fn.bytes(blob.size)+')<span style="display:block;font-size:11px;font-weight:600;opacity:.85;margin-top:2px;">'+wm+"</span>";
      if(aud.skipped)fn.alert(dom.statusAlert,tr("Video selesai, audio dilewati (non-MP4 >48 MB / tanpa audio).","Video done, audio skipped (non-MP4 >48MB or silent)."));
      dom.resultCard.classList.add("show");fn.resetBtn();dom.resultCard.scrollIntoView({behavior:"smooth"});
    },220);
  };
})();
