import assert from "node:assert/strict";
import {
  isProtectedLessonVideo,
  protectedLessonVideo,
} from "../src/lib/media.ts";

assert.equal(isProtectedLessonVideo("/api/app/intro"), true);
assert.equal(isProtectedLessonVideo("/api/media/01234567-89ab-4cd0-8ef1-23456789abcd"), true);
assert.equal(isProtectedLessonVideo("https://exemplo.com/video.mp4"), false);
assert.equal(isProtectedLessonVideo("/videos/publico.mp4"), false);
assert.equal(isProtectedLessonVideo(""), false);
assert.equal(protectedLessonVideo("https://exemplo.com/video.mp4"), null);
assert.equal(protectedLessonVideo("/api/app/intro"), "/api/app/intro");

console.log("Política de vídeo de aula OK");