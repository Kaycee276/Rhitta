import test from "node:test";
import assert from "node:assert/strict";
import { formatTime } from "../utils/formatTime";
import { formatDuration } from "../utils/formatDuration";

test("formatTime formats seconds into m:ss with zero padding", () => {
  assert.equal(formatTime(0), "0:00");
  assert.equal(formatTime(5), "0:05");
  assert.equal(formatTime(65), "1:05");
  assert.equal(formatTime(185.9), "3:05");
});

test("formatDuration formats track durations consistently", () => {
  assert.equal(formatDuration(0), "0:00");
  assert.equal(formatDuration(60), "1:00");
  assert.equal(formatDuration(245), "4:05");
});
