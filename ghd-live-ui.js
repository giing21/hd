(function(){
  "use strict";
  if(!/\/hd-tools/i.test(location.pathname))return;
  var G=window.GiingHD;if(!G||!G.liveAI||!G.liveAI.reply)return;
  var L=G.liveAI;
  function en(){return G.i18n&&G.i18n.isEn();}

  var css=document.createElement("style");
  css.textContent=".ghd-ai-fab{position:fixed;right:12px;bottom:76px;z-index:998;display:flex;align-items:center;gap:6px;padding:9px 13px;border-radius:999px;border:1px solid #38bdf8;background:linear-gradient(135deg,#0f172a,#1e3a5f);color:#e0f2fe;font:700 12px/1 sans-serif;box-shadow:0 6px 20px rgba(2,6,23,.65);cursor:pointer}" +
    ".ghd-ai-dot{width:8px;height:8px;border-radius:50%;background:#4ade80;box-shadow:0 0 8px #4ade80}" +
    ".ghd-ai-panel{display:none;position:fixed;right:12px;bottom:122px;width:min(336px,calc(100vw - 24px));max-height:60vh;z-index:999;background:#0f172a;border:1px solid #38bdf8;border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,.75);flex-direction:column;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f1f5f9}" +
    ".ghd-ai-panel.open{display:flex}" +
    ".ghd-ai-hd{display:flex;justify-content:space-between;align-items:center;padding:9px 12px;background:#162032;border-bottom:1px solid #2b384f;font-size:12px}" +
    ".ghd-ai-log{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px;max-height:230px;font-size:12px;line-height:1.45}" +
    ".ghd-ai-m{padding:8px 10px;border-radius:11px;max-width:88%;word-break:break-word}" +
    ".ghd-ai-m.ai{align-self:flex-start;background:#1e293b;border:1px solid #334155;color:#e2e8f0}" +
    ".ghd-ai-m.me{align-self:flex-end;background:#0369a1;color:#fff}" +
    ".ghd-ai-chips{display:flex;gap:5px;padding:6px 10px;overflow-x:auto;border-top:1px solid #1e293b}" +
    ".ghd-ai-chip{flex:0 0 auto;padding:5px 9px;border-radius:99px;border:1px solid #334155;background:#162032;color:#7dd3fc;font-size:11px;font-weight:600;cursor:pointer}" +
    ".ghd-ai-bar{display:flex;gap:6px;padding:8px;background:#162032;border-top:1px solid #2b384f}" +
    ".ghd-ai-in{flex:1;padding:8px 10px;border-radius:9px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:12.5px}" +
    ".ghd-ai-send{padding:0 12px;border:0;border-radius:9px;background:#7dd3fc;color:#041e2e;font-weight:700;font-size:12px;cursor:pointer}";
  document.head.appendChild(css);

  var fab=document.createElement("button");fab.type="button";fab.className="ghd-ai-fab";fab.setAttribute("aria-label","Live AI Studio");
  fab.innerHTML='<span class="ghd-ai-dot"></span><span>Live AI • Tier '+L.hw.tier+"</span>";
  var pan=document.createElement("div");pan.className="ghd-ai-panel";pan.setAttribute("role","dialog");pan.setAttribute("aria-label","Live AI Chat");
  pan.innerHTML='<div class="ghd-ai-hd"><div><b style="color:#7dd3fc;">Live AI Local</b> <span style="font-size:11px;color:#4ade80;">• Tier '+L.hw.tier+' ('+L.hw.cores+'C)</span></div><div><button id="ghd_aiClr" type="button" aria-label="Reset Chat" style="background:0;border:0;color:#cbd5e1;font-size:11px;cursor:pointer;margin-right:6px;">Reset</button><button id="ghd_aiX" type="button" aria-label="Tutup Live AI" style="background:0;border:0;color:#cbd5e1;font-size:16px;cursor:pointer;padding:0 4px;">✕</button></div></div>' +
    '<div id="ghd_aiLog" class="ghd-ai-log"></div>' +
    '<div class="ghd-ai-chips"><button type="button" class="ghd-ai-chip" data-q="analisa video">Analisa Video</button><button type="button" class="ghd-ai-chip" data-q="cek spek hp">Cek Device</button><button type="button" class="ghd-ai-chip" data-q="render cepat">Mode Cepat</button><button type="button" class="ghd-ai-chip" data-q="tiktok iphone">TikTok iOS</button><button type="button" class="ghd-ai-chip" data-q="whatsapp hd">WA HD</button></div>' +
    '<form id="ghd_aiF" class="ghd-ai-bar"><input id="ghd_aiIn" class="ghd-ai-in" type="text" placeholder="Tanya Live AI..." aria-label="Chat Live AI" autocomplete="off" /><button type="submit" class="ghd-ai-send">Kirim</button></form>';
  document.body.appendChild(fab);document.body.appendChild(pan);

  var log=document.getElementById("ghd_aiLog"),inp=document.getElementById("ghd_aiIn");
  function fmt(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>");}
  function addMsg(role,txt,save){
    var d=document.createElement("div");d.className="ghd-ai-m "+role;d.innerHTML=fmt(txt);
    log.appendChild(d);log.scrollTop=log.scrollHeight;
    if(save){L.mem.chat.push({r:role,t:txt});L.saveMem();}
  }
  function syncLang(){
    var isE=en();
    inp.placeholder=isE?"Ask Live AI...":"Tanya Live AI...";
    var sb=pan.querySelector(".ghd-ai-send");if(sb)sb.textContent=isE?"Send":"Kirim";
  }
  if(L.mem.chat.length){L.mem.chat.slice(-10).forEach(function(m){addMsg(m.r,m.t,false);});}
  else{addMsg("ai",en()?"Live AI active locally! Detected "+L.hw.form+" (Tier "+L.hw.tier+", "+L.hw.gpu+"). Select a video or ask me anything.":"Live AI aktif lokal! Terdeteksi **"+L.hw.form+"** (Tier **"+L.hw.tier+"**, "+L.hw.gpu+"). Pilih video atau tanya setelan terbaik di sini.",true);}

  function send(q){if(!q||!q.trim())return;addMsg("me",q.trim(),true);setTimeout(function(){addMsg("ai",L.reply(q),true);},70);}
  fab.addEventListener("click",function(){syncLang();pan.classList.toggle("open");if(pan.classList.contains("open"))log.scrollTop=log.scrollHeight;});
  document.getElementById("ghd_aiX").addEventListener("click",function(){pan.classList.remove("open");});
  document.getElementById("ghd_aiClr").addEventListener("click",function(){log.innerHTML="";L.mem.chat=[];L.saveMem();addMsg("ai",en()?"Chat memory reset.":"Memori chat direset.",true);});
  document.getElementById("ghd_aiF").addEventListener("submit",function(e){e.preventDefault();var v=inp.value;inp.value="";send(v);});
  pan.querySelectorAll(".ghd-ai-chip").forEach(function(b){b.addEventListener("click",function(){send(b.getAttribute("data-q"));});});

  if(G.dom.autoModal){
    new MutationObserver(function(){
      if(G.dom.autoModal.classList.contains("show")){
        var v=L.analyzeVideo();
        if(v)addMsg("ai",en()?"Video detected: "+v.ext+" "+v.w+"x"+v.h+" ("+v.sizeMB+" MB). Est. Tier "+L.hw.tier+": ~"+G.fn.fmtDur(v.etaSec)+".":"Video terdeteksi: **"+v.ext+" "+v.w+"x"+v.h+"** ("+v.sizeMB+" MB, "+v.qual+"). Estimasi Tier "+L.hw.tier+": **~"+G.fn.fmtDur(v.etaSec)+"**.",true);
      }
    }).observe(G.dom.autoModal,{attributes:true,attributeFilter:["class"]});
  }
})();
                                                                                                                             
