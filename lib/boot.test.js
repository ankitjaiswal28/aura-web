import { test } from "node:test";
import assert from "node:assert/strict";

import { BUILD_SECONDS, HOME_SECONDS, openingAlpha, soundPlan, statusLabel, uprightSegments } from "./boot.js";

test("never says AURA is online unless the backend answered", () => {
  assert.equal(statusLabel("ok"), "AURA online");
  assert.equal(statusLabel("error"), "AURA offline");
  assert.equal(statusLabel("checking"), "Connecting…");
  assert.equal(statusLabel("retrying"), "Connecting…");
});

test("every sound starts within the build and has a positive length", () => {
  const notes = soundPlan();

  assert.ok(notes.length > 0);
  for (const note of notes) {
    assert.ok(note.at >= 0 && note.at < BUILD_SECONDS, `bad start ${note.at}`);
    assert.ok(note.length > 0 && note.volume > 0 && note.frequency > 0);
  }
});

test("opening-only parts are gone on the home screen", () => {
  assert.equal(openingAlpha(0), 1);
  assert.equal(openingAlpha(BUILD_SECONDS), 1);
  assert.equal(openingAlpha(HOME_SECONDS), 0);
  assert.equal(openingAlpha(HOME_SECONDS + 100), 0);
});

test("an upright line stops short of the text it passes behind", () => {
  assert.deepEqual(uprightSegments(0, 100, []), [[0, 100]]);
  assert.deepEqual(uprightSegments(0, 100, [[20, 40]]), [[0, 20], [40, 100]]);
  assert.deepEqual(uprightSegments(0, 100, [[60, 120], [-10, 10]]), [[10, 60]]);
  assert.deepEqual(uprightSegments(0, 100, [[200, 300]]), [[0, 100]]);
});
