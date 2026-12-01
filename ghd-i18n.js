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
  st.textContent=".ghd-wrap{padding-bottom:84px!important}.ghd-head{position:relative;padding-top:38px!important}.ghd-lang-btn{position:absolute;top:10px;right:10px;padding:4px 9px;border-radius:99px;border:1px solid #334155;background:#0f172a;color:#38bdf8;font-size:11px;font-weight:700;cursor:pointer;z-index:5}";
  document.head.appendChild(st);
  var P=[].concat(G.I18N_P1||[],G.I18N_P2||[],G.I18N_P3||[],[[": Mati",": Off"]]);
  P.sort(function(a,b){return b[0].length-a[0].length;});
  var head=G.root?G.root.querySelector(".ghd-head"):null,btn=null,busy=false,tm=0;
  if(head){btn=document.createElement("button");btn.type="button";btn.className="ghd-lang-btn";head.appendChild(btn);btn.addEventListener("click",function(){var n=lang==="id"?"en":"id";try{localStorage.setItem(K,n);}catch(e){}apply(n);});}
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
    setTimeout(function(){busy=false;},15);
  }
  if(typeof MutationObserver!=="undefined"&&G.root)new MutationObserver(function(){if(busy)return;clearTimeout(tm);tm=setTimeout(function(){apply(lang);},55);}).observe(G.root,{childList:true,subtree:true,characterData:true});
  G.i18n={lang:function(){return lang;},isEn:function(){return lang==="en";},t:function(i,e){return lang==="en"?e:i;},apply:apply};
  apply(lang);
})();
