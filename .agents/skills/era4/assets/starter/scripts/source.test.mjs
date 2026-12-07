import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const read = (file) =>
  readFileSync(new URL("../" + file, import.meta.url), "utf8");
const plans = JSON.parse(read("src/films.json"));
test("the films preserve all supplied words and all 70 frame ranges", () => {
  const actual = plans.flatMap((p) =>
    p.scenes.map((s) => [s.start, s.end, s.headline, s.label]),
  );
  const expected = [
    ...read("plans/scripts.md").matchAll(
      /^\| (\d+)–(\d+) \| [^|]+ \| ([^|]+) \| ([^|]+) \|/gm,
    ),
  ].map(([, a, b, headline, label]) => [+a, +b, headline, label]);
  assert.equal(expected.length, 70);
  assert.deepEqual(actual, expected);
});
test("all 70 storyboard families, color stages, illustrations and bridge spans match Appendix B", () => {
  const boards = [
    ...read("plans/storyboards.md").matchAll(
      /^\| \d+ \/ [\d–]+ \| ([a-z]+) \/ ([a-z]+) \| ([^|]+) \| ([^|]+) \|/gm,
    ),
  ].map((m) => m.slice(1));
  assert.equal(boards.length, 70);
  assert.deepEqual(
    plans.flatMap((p) =>
      p.scenes.map((s) => [s.layout, s.theme, s.board, s.bridge]),
    ),
    boards,
  );
});
test("the brand mark is the exact faceted source asset", () => {
  const data = readFileSync(
    new URL("../public/brand/automation-era-brand.svg", import.meta.url),
  );
  assert.equal(
    createHash("sha256").update(data).digest("hex"),
    JSON.parse(read("public/brand/brand-tokens.json")).logo.sha256,
  );
});
