import { test } from "node:test";
import assert from "node:assert/strict";
import { studyReadingTime } from "./utils";

test("the study's reading time excludes closed method sections and MDX markup", () => {
  const page = '<Chapter title="Technical efficiency">' + "word ".repeat(200) +
    '<Method title="Data">' + "word ".repeat(300) + '</Method>' +
    '<Method title="DEA">more details</Method></Chapter>';
  assert.equal(studyReadingTime(page), 1);
  assert.equal(studyReadingTime(page + "\nLast sentence."), 2);
});
