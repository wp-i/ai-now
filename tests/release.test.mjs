import assert from "node:assert/strict";
import test from "node:test";
import { excludedFilms } from "../scripts/prepare-release.mjs";

test("only retired build copies are omitted, restoring films referenced by either page", () => {
  const topics = [{ items: [{ video: { src: "/originals/valsera.mp4" } }] }];
  const news = [{ demo: { video: { src: "/originals/pika-move.mp4#t=5" } } }];
  const omit = excludedFilms(topics, news);
  assert.ok(omit.includes("astra-piano.mp4"));
  assert.ok(!omit.includes("valsera.mp4"));
  assert.ok(!omit.includes("pika-move.mp4"));
  assert.ok(!omit.includes("suno-jealousy.mp4"));
  assert.ok(omit.every(name => /^[a-z0-9-]+\.mp4$/.test(name)));
});
