import { test } from "node:test";
import assert from "node:assert/strict";
import { photoStatus } from "./onboarding";

const shoot = 13 * 60 + 30;

test("a shoot cannot be recorded without evidence of the staging clean", () => {
  assert.equal(photoStatus(null, shoot), "missing");
});

test("a same-day shoot can be recorded as soon as the clean is complete", () => {
  assert.equal(photoStatus(11 * 60 + 30, shoot), "ready");
  assert.equal(photoStatus(shoot, shoot), "ready");
});

test("a shoot even one minute before cleaning ended needs review", () => {
  assert.equal(photoStatus(shoot + 1, shoot), "early");
});
