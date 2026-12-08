import test from "node:test";
import assert from "node:assert/strict";
process.env.GOOGLE_API_KEY = "x"; process.env.GEMINI_MODEL = "m";
const { getUniversityInformation, app } = await import("./index.js");
test("found + normalisation", async () => { const r = JSON.parse(await getUniversityInformation.invoke({ topic: "  FEES " })); assert.match(r.information, /December 5/); });
test("alias exams", async () => assert.match(JSON.parse(await getUniversityInformation.invoke({ topic: "exams" })).information, /December 15/));
test("not found", async () => assert.equal(JSON.parse(await getUniversityInformation.invoke({ topic: "wifi password" })).found, false));
test("invalid arg type fails", async () => assert.rejects(getUniversityInformation.invoke({ topic: 42 })));
test("blank prompt 400", async () => { const s = app.listen(0); const r = await fetch(`http://localhost:${s.address().port}/helpdesk/chat`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ prompt: " " }) }); s.close(); assert.equal(r.status, 400); });
