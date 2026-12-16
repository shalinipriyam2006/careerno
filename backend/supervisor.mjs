import { run, generate } from "./agents.mjs";
import { z } from "zod";
const brief = {
  analyze:
    "Review each resume section for clarity, grammar, ATS structure, project evidence and omissions. Parse the job description, eligibility, qualifications, keywords and skill gaps. Explain priorities. JSON {sections:[{section,evidence,improvement,why}],job:{role,required,preferred,responsibilities,eligibility},gaps:[{skill,priority,prerequisites,exercise,completionCriteria,minutes}],strengths:[string]}",
  tailor:
    "Edit the resume for this role, correct grammar and improve bullets. Use only facts in the resume. No new numbers. Return {text:plain resume string,changes:[string]}",
  write:
    "Prepare requested professional writing using only provided qualifications. JSON {text:string}",
  coach:
    "Give concise, actionable coaching. Ask about missing details first. JSON {text:string,nextTask:string}",
  learn:
    "Teach the selected skill. JSON {overview:string,prerequisites:[string],steps:[string],flashcards:[{front:string,back:string}],exercise:string,assessment:string,answer:string}",
  coding:
    "One original coding challenge for chosen topic and language. JSON {problem:string,examples:[string],tests:[string],hint:string,solution:string,complexity:string}",
  portfolio:
    "Review supplied public GitHub metadata and paths only. Avoid claims about unobserved code. Suggest improvements and a factual resume bullet. JSON {observed,limitations,nextSteps,bullet}",
};
const str = z.string().min(1);
const validators = {
  ask: z.object({ question: str, difficulty: str }).passthrough(),
  sheet: z.array(
    z
      .object({
        question: str,
        answer: z.union([str, z.number()]),
        explanation: str,
      })
      .passthrough(),
  ),
  plan: z.array(
    z
      .object({ day: z.coerce.number(), tasks: z.union([str, z.array(str)]) })
      .passthrough(),
  ),
  grade: z.object({ score: z.number().min(0).max(100) }).passthrough(),
  finish: z
    .object({
      score: z.number().min(0).max(100),
      revisionSheet: z.array(z.any()),
    })
    .passthrough(),
  learn: z
    .object({
      overview: str,
      flashcards: z.array(z.object({ front: str, back: str })),
    })
    .passthrough(),
  coding: z.object({ problem: str }).passthrough(),
  analyze: z
    .object({ sections: z.array(z.any()), gaps: z.array(z.any()) })
    .passthrough(),
};
export async function dispatch(a, d) {
  if (["discover", "profile"].includes(a)) {
    const c = z
      .object({
        name: str.max(100),
        domain: z.string().max(150).optional(),
        role: str.max(100),
        location: str.max(100),
        refresh: z.boolean().optional(),
      })
      .parse(d);
    return run(a, c);
  }
  if (d.consent !== true) throw Error();
  if (a === "portfolio") {
    const m = /^https:\/\/github\.com\/([\w-]+)(?:\/([\w.-]+))?\/?$/.exec(
      d.url,
    );
    if (!m || [".", ".."].includes(m[2])) throw Error();
    const r = await fetch(
      "https://api.github.com/" +
        (m[2]
          ? "repos/" + m[1] + "/" + m[2] + "/git/trees/HEAD?recursive=1"
          : "users/" + m[1] + "/repos?per_page=30"),
      { signal: AbortSignal.timeout(9000) },
    );
    if (!r.ok) throw Error();
    const x = await r.json();
    return generate(brief.portfolio, {
      paths: m[2]
        ? x.tree.slice(0, 300).map((f) => f.path)
        : x.map(({ name, language, description }) => ({
            name,
            language,
            description,
          })),
    });
  }
  let v = Object.hasOwn(brief, a)
    ? await generate(
        brief[a] +
          " Use the preferred learning language. Never add credentials, links or metrics not supplied.",
        d,
      )
    : await run(a, d);
  if (a === "ask" && d.recent.includes(v.question)) throw Error();
  return Object.hasOwn(validators, a)
    ? validators[a].parse(v)
    : ["coach", "tailor", "write"].includes(a)
      ? z.object({ text: str }).passthrough().parse(v)
      : v;
}
