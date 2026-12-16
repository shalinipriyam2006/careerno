import test from "node:test";
import assert from "node:assert/strict";
import { exercise, topics, match, rehearsal, review } from "../src/logic.js";
test("All categories with known inputs", () => {
  const expected = [
    7,
    8,
    2,
    6,
    3,
    2,
    9,
    27,
    6,
    6,
    2,
    6,
    1212,
    1,
    3,
    2,
    6,
    6,
    6,
    5,
    6,
    3,
    9,
    "are",
  ];
  // 6 + 3 - 2 = 7
  topics.forEach((k, i) =>
    assert.equal(exercise(k, 1, () => 0).answer, String(expected[i]), k),
  );
});
test("No C inside React, Java inside JavaScript, or SQL inside NoSQL", () => {
  assert.deepEqual(
    match({
      jd: "React, Java, SQL, C",
      resume: "JavaScript and NoSQL with React",
    }).matched,
    ["React"],
  );
});
test("Answer-specific follow-ups and review", () => {
  const turns = [{ question: "Example?", answer: "I used Java" }];
  assert.match(
    rehearsal(turns, {}, {}, { missing: [], matched: [] }).question,
    /Java/,
  );
  assert.equal(review(turns).revisionSheet[0].words, 3);
});
