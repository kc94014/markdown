(function(MT){
  const PREFIX = "melodyTiles.best.v2.";
  const OFFSET_KEY = "melodyTiles.offsetMs.v1";
  MT.getBest = function(key) {
    try { return Number(localStorage.getItem(PREFIX + key) || 0); } catch { return 0; }
  };
  MT.saveBest = function(key, score) {
    try {
      const old = MT.getBest(key);
      if (score > old) localStorage.setItem(PREFIX + key, String(score));
      return Math.max(old, score);
    } catch { return score; }
  };
  MT.getOffset = function() {
    try { return Number(localStorage.getItem(OFFSET_KEY) || 0); } catch { return 0; }
  };
  MT.saveOffset = function(ms) {
    try { localStorage.setItem(OFFSET_KEY, String(Math.round(Number(ms) || 0))); } catch {}
  };
})(window.MelodyTiles = window.MelodyTiles || {});
