import { test } from "node:test";
import assert from "node:assert/strict";

import { BUILD_SECONDS, soundPlan, statusLabel } from "./boot.js";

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
