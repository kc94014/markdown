(function(MT){
  const PREFIX = "melodyTiles.best.v2.";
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
})(window.MelodyTiles = window.MelodyTiles || {});
