(function () {
  "use strict";
  var G = window.GiingHD;
  if (!G) return;

  G.gov = {
    create: function (job) {
      var ewma = 14, lvl = 0, t0 = 0, frames = 0, active = true;

      function onVis() {
        if (!active || !job.active || document.visibilityState !== "visible") return;
        if (navigator.wakeLock && navigator.wakeLock.request) {
          navigator.wakeLock.request("screen").then(function (l) {
            if (job.active) job.wakeLock = l; else l.release();
          }).catch(function () { });
        }
      }
      document.addEventListener("visibilitychange", onVis);

      return {
        level: function () { return lvl; },
        start: function () { t0 = performance.now(); },
        // Sesuaikan beban shader otomatis saat HP mulai panas (thermal throttling)
        tune: function (p) {
          if (lvl >= 1) {
            p.aa = false;
            p.flowAmt = 0;
          }
          if (lvl >= 2 && p.mode > 1) p.mode = 1;
          return p;
        },
        end: function () {
          if (!active) return;
          var dt = Math.min(220, Math.max(2, performance.now() - t0));
          ewma = ewma * 0.88 + dt * 0.12;
          frames++;
          if (frames > 25) {
            var nxt = ewma > 95 ? 2 : (ewma > 55 ? 1 : 0);
            if (nxt !== lvl) {
              lvl = nxt;
              if (lvl > 0 && G.dom && G.fn) {
                G.fn.alert(G.dom.statusAlert, lvl === 2
                  ? "AI Governor: HP mulai panas (" + Math.round(ewma) + "ms/f), mode pendingin aktif agar anti-crash."
                  : "AI Governor: menjaga stabilitas FPS (" + Math.round(ewma) + "ms/f).");
              }
            }
          }
        },
        // Beri jeda napas singkat saat beban ekstrem atau antrean disk Virtual RAM padat
        cool: function () {
          if (lvl >= 2 && (frames % 10) === 0) return new Promise(function (r) { setTimeout(r, 22); });
          return null;
        },
        onGpuLost: function () {
          if (!active || !job.active) return;
          job.gpuLost = true;
        },
        stop: function () {
          active = false;
          document.removeEventListener("visibilitychange", onVis);
        }
      };
    }
  };
})();
