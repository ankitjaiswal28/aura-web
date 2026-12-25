import { test } from "node:test";
import assert from "node:assert/strict";

import { clockLabel, dateLabel, greetingFor } from "./home.js";

const at = (hour, minute = 0) => new Date(2026, 11, 25, hour, minute);

test("greets by the hour", () => {
  assert.equal(greetingFor(at(5)), "Good morning");
  assert.equal(greetingFor(at(12)), "Good afternoon");
  assert.equal(greetingFor(at(17)), "Good evening");
  assert.equal(greetingFor(at(4)), "Good evening");
});

test("shows a 12-hour clock and a short date", () => {
  assert.equal(clockLabel(at(0, 5)), "12:05 AM");
  assert.equal(clockLabel(at(13, 30)), "1:30 PM");
  assert.equal(dateLabel(at(9)), "Fri 25 Dec");
});
