// HTTP contract fixture. Requires disposable local MongoDB, no real provider calls.
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
assert.match(
  process.env.MONGODB_URI || "",
  /^mongodb:\/\/127\.0\.0\.1:\d+\/careernova_test$/,
);
process.env.GEMINI_API_KEY = process.env.TAVILY_API_KEY = "test-only";
const { default: app } = await import("../backend/app.mjs");
const server = app.listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const local = "http://127.0.0.1:" + server.address().port + "/api/";
const real = fetch;
let cookie = "",
  searches = 0;
global.fetch = async (url, options) => {
  const body = JSON.parse(options.body);
  if (url.startsWith("https://api.tavily.com/")) {
    assert(!options.body.includes("private-marker"));
    searches++;
    return Response.json({
      results: [
        {
          url: "https://company.example/jobs",
          content: "Graduate role requires SQL and Java.",
        },
      ],
    });
  }
  assert(url.startsWith("https://generativelanguage.googleapis.com/"));
  let context = JSON.parse(body.contents[0].parts[0].text);
  let prompt = body.systemInstruction.parts[0].text;
  let result = prompt.includes("Extract only")
    ? [
        { field: "Skills", quote: "SQL", source: 0 },
        { field: "Salary", quote: "invented salary figure", source: 0 },
      ]
    : prompt.includes("Ask exactly")
      ? {
          question: context.turns.length
            ? "Why use " + context.turns[0].answer + "?"
            : "What did you use?",
          difficulty: "Easy",
        }
      : prompt.includes("Produce 1")
        ? [
            {
              question: "Explain SQL",
              answer: "Query language",
              explanation: "Data access",
            },
          ]
        : prompt.includes("Edit the resume")
          ? { text: context.person.resume, changes: [] }
          : prompt.includes("Evaluate interview")
            ? { score: 80, revisionSheet: [] }
            : prompt.includes("Plan days")
              ? [{ day: 1, tasks: ["Review SQL"] }]
              : null;
  return Response.json({
    candidates: [{ content: { parts: [{ text: JSON.stringify(result) }] } }],
  });
};
async function post(path, body) {
  let r = await real(local + path, {
    method: "POST",
    headers: {
      cookie,
      "content-type": "application/json",
      "X-CareerNova": "1",
    },
    body: JSON.stringify(body),
  });
  assert.equal(r.status, 200, path);
  if (r.headers.get("set-cookie"))
    cookie = r.headers.get("set-cookie").split(";")[0];
  return r.json();
}
try {
  await post("auth/register", {
    email: randomUUID() + "@example.invalid",
    password: randomUUID(),
  });
  let c = {
    name: "Fixture",
    domain: "company.example",
    role: "Developer",
    location: "IN",
    resume: "private-marker",
  };
  assert.equal((await post("agent/discover", c))[0].domain, c.domain);
  let profile = await post("agent/profile", c);
  assert.equal(profile.facts.length, 1);
  assert.equal((await post("agent/profile", c)).cached, true);
  assert.equal(searches, 6);
  let ctx = {
    profile,
    settings: { count: 1, days: 1 },
    start: 1,
    end: 1,
    consent: true,
    person: { resume: c.resume },
    turns: [],
    recent: [],
  };
  assert.equal((await post("agent/tailor", ctx)).text, c.resume);
  assert.equal((await post("agent/sheet", ctx)).length, 1);
  assert.equal((await post("agent/plan", ctx))[0].day, 1);
  ctx.turns.push({ ...(await post("agent/ask", ctx)), answer: "Java" });
  assert.match((await post("agent/ask", ctx)).question, /Java/);
  assert.equal((await post("agent/finish", ctx)).score, 80);
  console.log("HTTP + database + simulated provider workflow passed");
} finally {
  await real(local + "state", {
    method: "DELETE",
    headers: { cookie, "X-CareerNova": "1" },
  });
  global.fetch = real;
  server.close();
  await mongoose.disconnect();
}
