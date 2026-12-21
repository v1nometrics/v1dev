import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { scrambleFrame } from "@/lib/scramble";

describe("scrambleFrame", () => {
  test("at eased=0 keeps the from string (padded)", () => {
    assert.ok(scrambleFrame("abc", "xyzzy", 0, "X").startsWith("abc"));
  });

  test("at eased=1 equals the to string", () => {
    assert.equal(scrambleFrame("abc", "olá mundo", 1, "X"), "olá mundo");
  });

  test("decodes lowercase and accented letters while retaining punctuation", () => {
    assert.equal(scrambleFrame("abc-def", "olá-sí!", 0.5, "X"), "XXX-XX!");
  });

  test("mid progress mixes noise without throwing on length mismatch", () => {
    assert.ok(scrambleFrame("short", "a much longer portuguese line", 0.4, "X").length > 5);
  });
});
