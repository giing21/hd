(function(){
  "use strict";
  var G=window.GiingHD;if(!G||!G.dom)return;
  var dom=G.dom,st=G.state,fn=G.fn;
  function tr(i,e){return G.i18n?G.i18n.t(i,e):i;}
  G.uiRec={
    open:function(){
      if(!st.rec)return;
      var r=st.rec,c=r.cfg,sc=st.meta.scan,out=fn.dims(st.meta.w,st.meta.h,c.res,c.engine==="ai_upscale");
      var tgt=G.engTools?(G.engTools.bps(c.bps,out.w,out.h,parseInt(c.fps,10)||60,st.meta.mbps)/1e6).toFixed(1):c.bps;
      dom.modalBadge.textContent=r.badge;dom.modalReason.textContent=r.reason;
      dom.modalSpecs.innerHTML="<div>Source: <b style='color:#38bdf8;'>"+(r.srcLabel||"General")+"</b></div><div>Output &amp; Target: <b>"+out.w+"x"+out.h+" • "+c.fps+" FPS • "+tgt+" Mbps VBR</b></div><div>AI Profile &amp; FXAA: <b>"+G.FILTERS[c.fltId||0].name+" • "+(c.aa?"FXAA On":"Off")+"</b></div>"+(sc?"<div>Review 1s: <b>Light "+Math.round(sc.luma*100)+"% • Detail "+Math.round(sc.edge*100)+"% • Motion "+Math.round(sc.mot*100)+"%</b></div>":"");
      dom.autoModal.classList.add("show");
    },
    build:async function(file,sc,isLatest){
      if(!isLatest())return;
      var w=st.meta.w,h=st.meta.h,dur=st.meta.dur>0?st.meta.dur:10,mbps=(file.size*8)/(dur*1e6),mp=Math.max((w*h)/1e6,0.2),mpm=mbps/mp,sh=Math.min(w,h);
      var src=G.detectSource?G.detectSource(file,st.meta):{id:"gen",label:"General",preset:"reels_60",fltId:1,aa:true,stab:"off",flow:"0",keepColor:false,aiRt:true,note:""};
      var isDark=sc&&(sc.dark>0.44||sc.luma<0.28),isGame=src.id==="screen"||(sc&&sc.edge>0.11&&!isDark);
      st.meta.mbps=mbps;st.meta.scan=sc;st.meta.sharpAuto=mpm<1.5||mbps<2.5?0.78:(mpm<3.2?0.56:0.40);
      var cfg=Object.assign({},G.PRESETS[src.preset]||G.PRESETS.reels_60);cfg.res=sh>=1080?"orig":"1080";if(src.preset!=="wa_safe"&&src.preset!=="wa_hd")cfg.bps="auto";
      cfg.fltId=src.id==="editor"?0:(isDark?3:(isGame?2:(mpm<2?4:src.fltId)));cfg.aa=src.aa;cfg.stab=(src.id==="cam"&&sc&&sc.mot>0.45)?"auto":src.stab;cfg.flow=src.flow;cfg.keepColor=src.keepColor;cfg.aiRt=src.aiRt;cfg.hdr=false;
      var badge="AI Detect: "+src.label,reason=src.note+" ("+w+"x"+h+", "+mbps.toFixed(1)+" Mbps).",tag=isDark?"Dark / Stage":(isGame?"Game / Detail":(mpm<2?"Anti-Blur":"HD Crisp"));
      if(G.aiApi&&G.aiApi.enabled()&&sc&&sc.snapB64){
        dom.metaQual.textContent="Gemini Vision...";var gRes=await G.aiApi.analyze(file,st.meta,src,sc.snapB64);if(!isLatest())return;
        if(gRes){if(typeof gRes.fltId==="number"&&gRes.fltId>=0&&gRes.fltId<=4)cfg.fltId=gRes.fltId;if(typeof gRes.aa==="boolean")cfg.aa=gRes.aa;if(typeof gRes.hdr==="boolean")cfg.hdr=gRes.hdr;if(gRes.tag)tag=gRes.tag;badge="Gemini Vision + "+src.label;if(gRes.reason)reason=gRes.reason;}
      }
      dom.metaBps.textContent=mbps.toFixed(1)+" Mbps";dom.metaSource.textContent=src.label;dom.metaQual.textContent=tag;
      if(G.updateBps)G.updateBps();
      st.rec={key:src.preset,cfg:cfg,srcLabel:src.label,badge:badge,reason:reason};
      if(st.supported){if(G.engReady){dom.renderBtn.disabled=false;fn.resetBtn();}else{dom.renderBtn.textContent=tr("Menyiapkan Mesin...","Loading Engine...");setTimeout(function(){if(!G.engReady&&st.file===file)fn.alert(dom.statusAlert,tr("Mesin belum termuat penuh. Muat ulang halaman jika tombol tetap terkunci.","Engine still loading. Reload page if locked."));},7000);}}
      G.uiRec.open();
    }
  };
})();
