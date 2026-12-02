(function(){
  "use strict";
  var G=window.GiingHD;if(!G||!G.dom)return;
  var K="ghd_lang_v18";
  function det(){
    var l=(navigator.languages&&navigator.languages.length)?[].slice.call(navigator.languages):[navigator.language||""];
    var id=l.some(function(x){return /^(id|ms|in)\b/i.test(String(x||""));});
    var tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"";}catch(e){}
    return (id||/^Asia\/(Jakarta|Pontianak|Makassar|Ujung_Pandang|Jayapura|Kuala_Lumpur|Kuching|Brunei)$/i.test(tz))?"id":"en";
  }
  var sv="";try{sv=localStorage.getItem(K)||"";}catch(e){}
  var lang=(sv==="id"||sv==="en")?sv:det();
  var st=document.createElement("style");
  st.textContent=".ghd-wrap{padding-bottom:84px!important}.ghd-head{position:relative;z-index:0;isolation:isolate;padding-top:44px!important}.ghd-lang-btn{position:absolute;top:10px;right:10px;min-height:28px;padding:5px 11px;border-radius:99px;border:1px solid #38bdf8;background:#0f172a;color:#7dd3fc;font-size:11.5px;font-weight:700;cursor:pointer;z-index:1}";
  document.head.appendChild(st);
  var P=[].concat(G.I18N_P1||[],G.I18N_P2||[],G.I18N_P3||[],[[": Mati",": Off"]]);
  P.sort(function(a,b){return b[0].length-a[0].length;});
  var head=G.root?G.root.querySelector(".ghd-head"):null,btn=null,busy=false,tm=0,aTm=0;
  if(head){
    btn=document.createElement("button");btn.type="button";btn.className="ghd-lang-btn";
    btn.textContent=lang==="en"?"EN • ID":"ID • EN";
    head.appendChild(btn);
    btn.addEventListener("click",function(){var n=lang==="id"?"en":"id";try{localStorage.setItem(K,n);}catch(e){}apply(n);});
  }
  function a11y(en){
    try{document.documentElement.lang=en?"en":"id";}catch(e){}
    if(G.root&&!document.querySelector('main,[role="main"]'))G.root.setAttribute("role","main");
    if(btn)btn.setAttribute("aria-label",en?"Switch language to Indonesian":"Ganti bahasa ke Inggris");
    var m={ghd_videoInput:en?"Select video file":"Pilih file video",ghd_filterStr:en?"HD profile strength":"Kekuatan profil HD",ghd_apiOn:en?"Enable Gemini Vision AI":"Aktifkan Gemini Vision AI",ghd_apiKey:en?"Gemini API Key":"Kunci API Gemini",ghd_baR:en?"Before and after GPU preview slider":"Slider perbandingan preview GPU"};
    Object.keys(m).forEach(function(id){var el=document.getElementById(id);if(el)el.setAttribute("aria-label",m[id]);});
    ["ghd_statusAlert","ghd_browserAlert","ghd_diag"].forEach(function(id){var el=document.getElementById(id);if(el&&!el.getAttribute("aria-live")){el.setAttribute("role","status");el.setAttribute("aria-live","polite");}});
    if(G.root){var els=G.root.querySelectorAll("select,input:not([type=hidden])");for(var i=0;i<els.length;i++){var e=els[i];if(e.getAttribute("aria-label")||(e.id&&document.querySelector('label[for="'+e.id+'"]'))||(e.closest&&e.closest("label")))continue;var lb=e.parentNode&&e.parentNode.querySelector("strong,b,label");if(lb)e.setAttribute("aria-label",lb.textContent.trim());}}
  }
  function conv(s,en){
    if(!s)return s;
    for(var i=0;i<P.length;i++){var a=en?P[i][0]:P[i][1],b=en?P[i][1]:P[i][0];if(s.indexOf(a)!==-1)s=s.split(a).join(b);}
    return en?s.replace(/\bMati\b/g,"Off"):s.replace(/\bOff\b/g,"Mati");
  }
  function apply(l){
    busy=true;lang=l==="en"?"en":"id";var en=lang==="en";
    if(btn)btn.textContent=en?"EN • ID":"ID • EN";
    if(G.root&&document.createTreeWalker){var w=document.createTreeWalker(G.root,NodeFilter.SHOW_TEXT,null,false),n;while((n=w.nextNode())){if(n.parentNode&&n.parentNode.tagName==="SCRIPT")continue;var v=conv(n.nodeValue,en);if(v!==n.nodeValue)n.nodeValue=v;}}
    var ak=document.getElementById("ghd_apiKey");if(ak)ak.placeholder=en?"Paste Gemini API Key (AIza...)":"Tempel Gemini API Key (AIza...)";
    if(G.FILTERS)for(var i=0;i<G.FILTERS.length;i++)G.FILTERS[i].desc=conv(G.FILTERS[i].desc,en);
    if(G.renderSeoLang)G.renderSeoLang(lang);
    clearTimeout(aTm);aTm=setTimeout(function(){a11y(en);},260);
    setTimeout(function(){busy=false;},20);
  }
  if(typeof MutationObserver!=="undefined"&&G.root)new MutationObserver(function(){if(busy||!G.bootADone)return;clearTimeout(tm);tm=setTimeout(function(){apply(lang);},140);}).observe(G.root,{childList:true,subtree:true});
  G.i18n={lang:function(){return lang;},isEn:function(){return lang==="en";},t:function(i,e){return lang==="en"?e:i;},apply:apply,a11y:a11y};
  if(lang==="en")apply("en");else setTimeout(function(){a11y(false);},120);
})();
