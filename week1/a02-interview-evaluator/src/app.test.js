import test from "node:test";
import assert from "node:assert/strict";
process.env.GOOGLE_API_KEY = "x"; process.env.GEMINI_MODEL = "m";
const { validate, extractText } = await import("./index.js");
const ok = { topic: "JS", difficulty: "beginner", question: "q", candidateAnswer: "a" };
test("valid", () => assert.equal(validate(ok), null));
test("empty answer", () => assert.ok(validate({ ...ok, candidateAnswer: "  " })));
test("bad reference", () => assert.ok(validate({ ...ok, referenceAnswer: "" })));
test("extract blocks", () => assert.equal(extractText({ content: [{ type: "text", text: "hi" }] }), "hi"));
