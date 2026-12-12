const assert = require("assert");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
global.window = {};
global.localStorage = {
  _data: {},
  getItem(k) { return this._data[k] ?? null; },
  setItem(k, v) { this._data[k] = String(v); }
};

eval(fs.readFileSync(path.join(root, "js/storage.js"), "utf8"));
eval(fs.readFileSync(path.join(root, "js/songs.js"), "utf8"));

const MT = global.window.MelodyTiles;

// Test 1: All 10 built-in tracks exist and generate valid charts + hold/dual notes
assert.strictEqual(MT.songs.length, 16, "Should have 10 built-in public-domain songs");
let holdCount = 0, dualCount = 0;
for (let i = 0; i < MT.songs.length; i++) {
  for (const diff of ["easy", "normal"]) {
    const chart = MT.createBuiltInChart(i, diff);
    assert(chart.events.length > 20, `Song ${i} (${diff}) should have > 20 events`);
    assert(chart.backing.length > 20, `Song ${i} (${diff}) should have backing events`);
    assert(chart.duration > 20, `Song ${i} (${diff}) duration should be > 20s`);
    for (const ev of chart.events) {
      assert(ev.lane >= 0 && ev.lane <= 3, "Lane must be 0..3");
      assert(ev.note >= 36 && ev.note <= 96, "MIDI note in valid range");
      if (ev.holdDur > 0) holdCount++;
      if (ev.isDual) dualCount++;
    }
  }
}
assert(holdCount > 0, "Should generate Hold Notes for sustained melody phrases");
assert(dualCount > 0, "Should generate Dual/Chord Notes in NORMAL mode");

// Test 2: Storage best score & audio offset persistence
assert.strictEqual(MT.getBest("0-easy"), 0);
assert.strictEqual(MT.saveBest("0-easy", 12500), 12500);
assert.strictEqual(MT.saveBest("0-easy", 9000), 12500);
MT.saveOffset(45);
assert.strictEqual(MT.getOffset(), 45);

// Test 3: Custom chart generation with onset objects
const mockOnsets = Array.from({ length: 16 }, (_, i) => ({
  time: i * 0.5,
  strength: 0.8,
  brightness: (i % 4) / 4
}));
const customEasy = MT.createCustomChart(mockOnsets, 120, 10, "easy");
const customNormal = MT.createCustomChart(mockOnsets, 120, 10, "normal");
assert.strictEqual(customEasy.events.length, 16);
assert.strictEqual(customNormal.events.length, 16);

console.log(`ALL TESTS PASSED: 16 songs verified, ${holdCount} hold-note instances, ${dualCount} dual-note instances.`);
