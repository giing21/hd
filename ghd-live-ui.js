(function(){
  "use strict";
  if(!/\/hd-tools/i.test(location.pathname))return;
  var G=window.GiingHD;if(!G||!G.liveAI||!G.liveAI.askAsync)return;
  var L=G.liveAI,qLock=false,qPend=[],lastAnnSig="",unread=0,sessGreeted=false,userScrolling=false,scTm=0;
  function en(){return G.i18n&&G.i18n.isEn();}

  var css=document.createElement("style");
  css.textContent=".ghd-ai-fab{position:fixed;right:12px;bottom:76px;z-index:998;display:flex;align-items:center;gap:6px;padding:9px 13px;border-radius:999px;border:1px solid #38bdf8;background:linear-gradient(135deg,#0f172a,#1e3a5f);color:#e0f2fe;font:700 12px/1 sans-serif;box-shadow:0 6px 20px rgba(2,6,23,.65);cursor:pointer;transform:translateZ(0);will-change:transform}.ghd-ai-fab.hide{display:none}.ghd-ai-dot{width:8px;height:8px;border-radius:50%;background:#4ade80;box-shadow:0 0 8px #4ade80}.ghd-ai-bdg{display:none;min-width:17px;height:17px;padding:0 5px;border-radius:99px;background:#ef4444;color:#fff;font:800 10.5px/17px sans-serif;text-align:center}.ghd-ai-bdg.show{display:inline-block}.ghd-ai-panel{display:none;position:fixed;right:12px;bottom:74px;width:min(348px,calc(100vw - 24px));max-height:min(68vh,calc(100dvh - 102px));z-index:1005;background:#0f172a;border:1px solid #38bdf8;border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,.82);flex-direction:column;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f1f5f9;contain:layout style;transform:translateZ(0);backface-visibility:hidden}.ghd-ai-panel.open{display:flex}.ghd-ai-hd{display:flex;justify-content:space-between;align-items:center;padding:9px 12px;background:#162032;border-bottom:1px solid #2b384f;font-size:12px;flex-shrink:0}.ghd-ai-st{font-size:10.5px;color:#4ade80;margin-top:2px}.ghd-ai-log{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:10px 10px 14px;display:flex;flex-direction:column;gap:8px;min-height:120px;font-size:12px;line-height:1.48;-webkit-overflow-scrolling:touch;touch-action:pan-y;scroll-behavior:smooth;will-change:scroll-position;transform:translateZ(0);contain:content}.ghd-ai-log::-webkit-scrollbar{width:4px}.ghd-ai-log::-webkit-scrollbar-thumb{background:#334155;border-radius:4px}.ghd-ai-m{padding:8px 10px;border-radius:12px;max-width:89%;word-break:break-word;white-space:pre-line;contain:layout style;transform:translateZ(0)}.ghd-ai-m.ai{align-self:flex-start;background:#1e293b;border:1px solid #334155;color:#e2e8f0}.ghd-ai-m.me{align-self:flex-end;background:#0369a1;color:#fff}.ghd-ai-typ{align-self:flex-start;padding:7px 10px;border-radius:11px;background:#162032;border:1px dashed #38bdf8;color:#7dd3fc;font-size:11.5px;font-style:italic}.ghd-ai-chips{display:flex;gap:5px;padding:6px 10px;overflow-x:auto;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;touch-action:pan-x;border-top:1px solid #1e293b;flex-shrink:0}.ghd-ai-chips::-webkit-scrollbar{display:none}.ghd-ai-chip{flex:0 0 auto;padding:5px 9px;border-radius:99px;border:1px solid #334155;background:#162032;color:#7dd3fc;font-size:11px;font-weight:600;cursor:pointer}.ghd-ai-bar{display:flex;gap:6px;padding:8px;background:#162032;border-top:1px solid #2b384f;flex-shrink:0}.ghd-ai-in{flex:1;padding:8px 10px;border-radius:9px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:12.5px}.ghd-ai-send{padding:0 12px;border:0;border-radius:9px;background:#7dd3fc;color:#041e2e;font-weight:700;font-size:12px;cursor:pointer}";
  document.head.appendChild(css);

  var CHIPS=[
    ["Analisa Video","Analyze Video","analisa video"],
    ["Cek Device","Check Device","cek spek hp"],
    ["Mode Cepat","Fast Mode","render cepat"],
    ["60 FPS Mulus","60 FPS Smooth","naikkan 60fps"],
    ["TikTok Android","TikTok Android","tiktok android"],
    ["TikTok iOS","TikTok iOS","tiktok iphone"],
    ["FB Reels","FB Reels","upload ke facebook"],
    ["WA HD","WA HD","whatsapp hd"],
    ["Info Fitur","Features","ada info apa saja"]
  ];

  var fab=document.createElement("button");fab.type="button";fab.className="ghd-ai-fab";fab.setAttribute("aria-label","Live CS AI");
  fab.innerHTML='<span class="ghd-ai-dot"></span><span>Live CS AI • Tier '+L.hw.tier+'</span><span id="ghd_aiBdg" class="ghd-ai-bdg"></span>';
  var pan=document.createElement("div");pan.className="ghd-ai-panel";pan.setAttribute("role","dialog");pan.setAttribute("aria-label","Live CS AI Chat");
  pan.innerHTML='<div class="ghd-ai-hd"><div><b style="color:#7dd3fc;">Live CS AI (Hybrid Local)</b><div id="ghd_aiSt" class="ghd-ai-st">● Online • Tier '+L.hw.tier+' ('+L.hw.cores+'C)</div></div><div><button id="ghd_aiClr" type="button" aria-label="Reset Chat" style="background:0;border:0;color:#cbd5e1;font-size:11px;cursor:pointer;margin-right:8px;">Reset</button><button id="ghd_aiX" type="button" aria-label="Close Live CS" style="background:0;border:0;color:#cbd5e1;font-size:16px;cursor:pointer;padding:2px 6px;">✕</button></div></div><div id="ghd_aiLog" class="ghd-ai-log" aria-live="polite"></div><div id="ghd_aiChips" class="ghd-ai-chips"></div><form id="ghd_aiF" class="ghd-ai-bar"><input id="ghd_aiIn" class="ghd-ai-in" type="text" placeholder="Tanya CS Live AI..." aria-label="Chat CS Live AI" autocomplete="off" /><button type="submit" class="ghd-ai-send">Kirim</button></form>';
  document.body.appendChild(fab);document.body.appendChild(pan);

  var log=document.getElementById("ghd_aiLog"),inp=document.getElementById("ghd_aiIn"),stEl=document.getElementById("ghd_aiSt"),chipBox=document.getElementById("ghd_aiChips"),bdg=document.getElementById("ghd_aiBdg");
  log.addEventListener("touchstart",function(){userScrolling=true;clearTimeout(scTm);},{passive:true});
  log.addEventListener("touchend",function(){scTm=setTimeout(function(){userScrolling=false;},700);},{passive:true});

  function fmt(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/\*([^*\n]+)\*/g,"<em>$1</em>");}
  function scrollEnd(force){
    if(userScrolling&&!force)return;
    requestAnimationFrame(function(){
      if(log.scrollTo)log.scrollTo({top:log.scrollHeight+120,behavior:force?"auto":"smooth"});
      else log.scrollTop=log.scrollHeight+120;
    });
  }
  function setSt(t){if(stEl)stEl.textContent=t;}
  function setBdg(n){unread=Math.max(0,n);if(!bdg)return;bdg.textContent=unread>9?"9+":String(unread);bdg.classList.toggle("show",unread>0);}
  function idleSt(){
    var vc=Object.keys(L.mem.vocab||{}).length,rc=(L.mem.rules||[]).length,tc=L.getTimeCtx(en()),net=navigator.onLine?"Hybrid":"Offline";
    setSt("● "+net+" "+tc.timeStr+" • Tier "+L.hw.tier+" ("+L.hw.cores+"C)"+(vc?" • DB "+vc+(en()?"w":" kata"):"")+(rc?" • "+rc+(en()?"r":" aturan"):""));
  }
  function makeGreet(returning){
    var isE=en(),tc=L.getTimeCtx(isE),nm=L.mem.userName||(isE?"friend":"Kak");
    if(returning){
      return isE
        ?tc.greet+", "+nm+"! ("+tc.timeStr+") 😊 Welcome back to **AI HD Video Studio** on **"+L.hw.form+" (Tier "+L.hw.tier+")**. Ready to enhance another video?"
        :tc.greet+", "+nm+"! ("+tc.timeStr+") 😊 Senang bertemu kembali di **AI HD Video Studio** ("+L.hw.form+" • Tier "+L.hw.tier+"). Ada video baru yang mau dijernihkan "+tc.part+" ini?";
    }
    return isE
      ?tc.greet+", "+nm+"! ("+tc.timeStr+") 😊 Welcome to **AI HD Video Studio**. I'm your Hybrid CS assistant on **"+L.hw.form+" (Tier "+L.hw.tier+")**. Select a video or ask me anything!"
      :tc.greet+", "+nm+"! ("+tc.timeStr+") 😊 Selamat datang di **AI HD Video Studio**. Saya asisten CS Hybrid Anda di **"+L.hw.form+" (Tier "+L.hw.tier+")**. Silakan pilih video atau tanyakan kendala apa pun, saya siap bantu dengan sabar!";
  }
  function greetOnOpen(){
    if(sessGreeted)return;sessGreeted=true;
    var hasHist=L.mem.chat&&L.mem.chat.length>0;
    var lastAt=hasHist?(L.mem.chat[L.mem.chat.length-1].at||0):0;
    if(!hasHist||(Date.now()-lastAt)>600000){
      var typ=document.createElement("div");typ.className="ghd-ai-typ";
      typ.textContent=en()?"CS AI is greeting you...":"CS AI sedang menyapa Anda...";
      log.appendChild(typ);scrollEnd(false);
      setTimeout(function(){
        if(typ.parentNode)typ.parentNode.removeChild(typ);
        addMsg("ai",makeGreet(hasHist),true);idleSt();
      },420);
    }
  }
  function setOpen(on){
    pan.classList.toggle("open",on);fab.classList.toggle("hide",on);
    if(on){syncLang();setBdg(0);scrollEnd(true);greetOnOpen();}
  }
  function addMsg(role,txt,save){
    var d=document.createElement("div");d.className="ghd-ai-m "+role;d.innerHTML=fmt(txt);
    log.appendChild(d);scrollEnd(false);
    if(save){L.mem.chat.push({r:role,t:txt,at:Date.now()});L.saveMem();}
    if(role==="ai"&&!pan.classList.contains("open"))setBdg(unread+1);
  }
  function renderChips(){
    var isE=en();chipBox.innerHTML="";
    CHIPS.forEach(function(c){
      var b=document.createElement("button");b.type="button";b.className="ghd-ai-chip";
      b.textContent=isE?c[1]:c[0];b.addEventListener("click",function(){send(c[2]);});
      chipBox.appendChild(b);
    });
  }
  function syncLang(){
    var isE=en();inp.placeholder=isE?"Ask Hybrid CS AI...":"Tanya CS Live AI...";
    var sb=pan.querySelector(".ghd-ai-send");if(sb)sb.textContent=isE?"Send":"Kirim";
    renderChips();idleSt();
  }
  syncLang();

  if(L.mem.chat&&L.mem.chat.length){
    var frag=document.createDocumentFragment();
    L.mem.chat.slice(-14).forEach(function(m){var d=document.createElement("div");d.className="ghd-ai-m "+m.r;d.innerHTML=fmt(m.t);frag.appendChild(d);});
    log.appendChild(frag);scrollEnd(true);
  }

  async function processQueue(){
    if(qLock||!qPend.length)return;qLock=true;
    while(qPend.length){
      var item=qPend.shift(),myEp=L.epoch||1,typ=document.createElement("div");typ.className="ghd-ai-typ";
      typ.textContent=en()?"CS AI is researching your question...":"CS AI sedang meneliti pertanyaan Anda...";
      log.appendChild(typ);scrollEnd(false);
      var ans=await L.askAsync(item,function(stage){
        if((L.epoch||1)!==myEp)return;
        if(stage==="research"){setSt(en()?"● Researching answer...":"● Sedang meneliti jawaban...");typ.textContent=en()?"CS AI is analyzing request & device...":"CS AI sedang meneliti permintaan & perangkat...";}
        else if(stage==="hybrid"){setSt(en()?"● Hybrid AI reasoning...":"● Penalaran Hybrid AI...");typ.textContent=en()?"Hybrid AI is thinking carefully...":"Hybrid AI sedang menalar jawaban terbaik...";}
        else if(stage==="typing"){setSt(en()?"● Typing reply...":"● Sedang mengetik balasan...");typ.textContent=en()?"CS AI is typing a reply...":"CS AI sedang menyusun balasan terbaik...";}
      });
      if(typ.parentNode)typ.parentNode.removeChild(typ);
      if(!ans||(L.epoch||1)!==myEp){idleSt();continue;}
      addMsg("ai",ans.text,true);idleSt();
    }
    qLock=false;
  }

  function send(q){
    var s=(q||"").trim();if(!s)return;
    if(qPend.length>=3){addMsg("ai",en()?"Please wait a moment, I'm finishing your previous questions first 😊":"Mohon tunggu sebentar ya Kak, saya selesaikan pertanyaan sebelumnya dulu 😊",false);return;}
    addMsg("me",s,true);qPend.push(s);processQueue();
  }
  fab.addEventListener("click",function(){setOpen(true);});
  document.getElementById("ghd_aiX").addEventListener("click",function(){setOpen(false);});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&pan.classList.contains("open"))setOpen(false);});
  document.getElementById("ghd_aiClr").addEventListener("click",function(){log.innerHTML="";qPend.length=0;lastAnnSig="";sessGreeted=true;L.clearMem();setBdg(0);addMsg("ai",makeGreet(false),true);idleSt();});
  document.getElementById("ghd_aiF").addEventListener("submit",function(e){e.preventDefault();var v=inp.value;inp.value="";send(v);});
  var langBtn=document.querySelector(".ghd-lang-btn");if(langBtn)langBtn.addEventListener("click",function(){setTimeout(syncLang,40);});

  if(G.dom.autoModal){
    new MutationObserver(function(){
      if(G.dom.autoModal.classList.contains("show")){
        var v=L.analyzeVideo();if(!v)return;
        var sig=v.name+"_"+v.sizeMB;if(sig===lastAnnSig)return;lastAnnSig=sig;
        L.absorbVisitor("upload "+v.ext+" "+v.w+"x"+v.h+" "+v.ori,"vision_auto");
        var vLine=v.vis?(en()?" • Light "+v.vis.luma+"%, Detail "+v.vis.edge+"%":" • Cahaya "+v.vis.luma+"%, Detail "+v.vis.edge+"%"):"";
        addMsg("ai",en()?"I just scanned your new video: **"+v.ext+" "+v.w+"x"+v.h+"** ("+v.sizeMB+" MB"+vLine+"). Est. Tier "+L.hw.tier+": **~"+G.fn.fmtDur(v.etaSec)+"**. Need TikTok, FB, WA, or 2K settings?":"Saya baru memindai video baru Anda Kak 😊 **"+v.ext+" "+v.w+"x"+v.h+"** ("+v.sizeMB+" MB • "+v.qual+vLine+"). Estimasi Tier "+L.hw.tier+": **~"+G.fn.fmtDur(v.etaSec)+"**. Mau saya aturkan untuk TikTok, FB, WA, atau 2K?",true);
        idleSt();
      }
    }).observe(G.dom.autoModal,{attributes:true,attributeFilter:["class"]});
  }
})();
