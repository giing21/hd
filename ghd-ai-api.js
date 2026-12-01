(function () {
  "use strict";
  var G = window.GiingHD;
  if (!G || !G.dom || !G.dom.quotaBar) return;

  var K_KEY = "ghd_gem_key", K_ON = "ghd_gem_on";
  var box = document.createElement("div");
  box.className = "ghd-fbox";
  box.style.marginBottom = "10px";
  box.innerHTML =
    '<div style="display:flex;justify-content:space-between;align-items:center;">' +
      '<strong style="font-size:12px;color:#38bdf8;">Kolaborasi AI Cloud (Gemini Vision • Opsional)</strong>' +
      '<input type="checkbox" id="ghd_apiOn" style="width:17px;height:17px;accent-color:#38bdf8;" />' +
    "</div>" +
    '<div style="font-size:11px;color:#94a3b8;margin-top:3px;">Kirim 1 frame kecil (~15 KB) untuk auto-analisis pro. Render tetap lokal di GPU HP.</div>' +
    '<div id="ghd_apiWrap" style="display:none;margin-top:8px;">' +
      '<input id="ghd_apiKey" type="password" placeholder="Tempel Gemini API Key (AIza...)" style="width:100%;padding:7px 8px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#f1f5f9;font-size:12px;" />' +
      '<div id="ghd_apiSt" style="font-size:11px;color:#94a3b8;margin-top:5px;">Disimpan lokal di browser kamu saja.</div>' +
    "</div>";

  G.dom.quotaBar.parentNode.insertBefore(box, G.dom.quotaBar);

  var onEl = document.getElementById("ghd_apiOn"), wrapEl = document.getElementById("ghd_apiWrap");
  var keyEl = document.getElementById("ghd_apiKey"), stEl = document.getElementById("ghd_apiSt");

  try {
    keyEl.value = localStorage.getItem(K_KEY) || "";
    onEl.checked = localStorage.getItem(K_ON) === "1" && !!keyEl.value;
  } catch (e) { }
  wrapEl.style.display = onEl.checked ? "block" : "none";

  function save() {
    wrapEl.style.display = onEl.checked ? "block" : "none";
    try { localStorage.setItem(K_KEY, keyEl.value.trim()); localStorage.setItem(K_ON, onEl.checked ? "1" : "0"); } catch (e) { }
  }
  onEl.addEventListener("change", save);
  keyEl.addEventListener("input", save);

  G.aiApi = {
    enabled: function () { return !!(onEl.checked && keyEl.value.trim().length > 15); },
    analyze: async function (file, meta, srcInfo, snapB64) {
      if (!this.enabled() || !snapB64) return null;
      var key = keyEl.value.trim();
      stEl.textContent = "Menghubungi Gemini Vision...";
      var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var tm = ctrl ? setTimeout(function () { ctrl.abort(); }, 4500) : 0;
      try {
        var prompt = "Analyze video frame (src:" + (srcInfo ? srcInfo.label : "general") + "," + meta.w + "x" + meta.h + "). Pick fltId: 0=original/editor, 1=4K Crisp, 2=Game/HUD, 3=Dark HDR, 4=Anti-Blur. Reply JSON only: {\"tag\":\"short\",\"fltId\":1,\"aa\":true,\"hdr\":false,\"reason\":\"1 short sentence\"}";
        var res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(key), {
          method: "POST", signal: ctrl ? ctrl.signal : undefined,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: "image/jpeg", data: snapB64 } }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.2, maxOutputTokens: 120 }
          })
        });
        if (tm) clearTimeout(tm);
        if (!res.ok) throw new Error("HTTP " + res.status);
        var j = await res.json();
        var out = JSON.parse(j.candidates[0].content.parts[0].text);
        stEl.textContent = "Gemini Vision aktif: " + (out.tag || "OK");
        return out;
      } catch (e) {
        if (tm) clearTimeout(tm);
        stEl.textContent = "AI Lokal aktif (API dilewati)";
        return null;
      }
    }
  };
})();
