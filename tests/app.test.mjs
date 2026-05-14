import assert from "node:assert/strict";
import { createInitialMatches, countCombinations, getRiskProfile, summarizeGrid } from "../src/app.js";

const matches = createInitialMatches(3);
assert.equal(matches.length, 3);
assert.deepEqual(matches[0].picks, ["1"]);

const multiple = [
  { id: 1, home: "A", away: "B", picks: ["1", "N"] },
  { id: 2, home: "C", away: "D", picks: ["1", "N", "2"] },
  { id: 3, home: "E", away: "F", picks: ["2"] },
];

assert.equal(countCombinations(multiple), 6);
assert.equal(getRiskProfile(1, 0), "Simple");
assert.equal(getRiskProfile(12, 3), "Prudent");
assert.equal(getRiskProfile(72, 6), "Équilibré");
assert.equal(getRiskProfile(243, 8), "Agressif");

const summary = summarizeGrid(multiple, 2);
assert.equal(summary.combinations, 6);
assert.equal(summary.multipleMatches, 2);
assert.equal(summary.cost, 12);
assert.deepEqual(summary.distribution, { "1": 2, N: 2, "2": 2 });
