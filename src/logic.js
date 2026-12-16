export const topics =
  "Speed drill|Addition|Subtraction|Multiplication|Division|Tables|Squares|Cubes|Percentages|Ratios|Profit|Simple interest|Compound interest|Time and work|Speed|HCF|LCM|Number systems|Averages|Probability|Permutations|Combinations|Logical reasoning|Verbal ability".split(
    "|",
  );
export function exercise(topic, level = 1, random = Math.random) {
  const n = (k) => 1 + Math.floor(random() * k),
    a = n(8 * level) + 2,
    b = n(9) + 1,
    c = n(10),
    x = a * b,
    y = b * c,
    g = (u, v) => (v ? g(v, u % v) : u),
    h = g(x, y);
  const [q, answer, why] = [
    [x + " + " + a + " − " + b, x + a - b, "Add first, then subtract " + b],
    [x + " + " + y, x + y, "Group the tens and add the units."],
    [a + b + " − " + a, b, "Count up from " + a + " to " + (a + b)],
    [a + " × " + b, x, "Split into " + a + " × " + (b - 1) + " plus " + a],
    [x + " ÷ " + b, a, "Check by multiplying the answer by " + b],
    [b + " × " + c, b * c, "Add " + b + " a total of " + c + " times."],
    [a + "²", a * a, a + " × " + a],
    [a + "³", a ** 3, a + " × " + a + " × " + a],
    [b * 5 + "% of " + a * 20, x, "Divide by 100 and multiply by " + b * 5],
    [
      "Split " + (a + c) * b + " in ratio " + a + " : " + c + ". First share?",
      x,
      "Divide total by " + (a + c) + " and multiply by " + a,
    ],
    [
      "Cost " + a * 100 + ", sale " + (a * 100 + x) + ". Profit %?",
      b,
      "Profit divided by cost × 100",
    ],
    [
      "Simple interest on " + a * 100 + " at " + b + "% for " + c + " years?",
      x * c,
      "Principal × rate × time / 100",
    ],
    [
      "Interest on " +
        a * 10000 +
        " at " +
        b +
        "% compounded annually for 2 years?",
      a * ((100 + b) ** 2 - 10000),
      "Subtract principal from principal × (1 + rate / 100)²",
    ],
    [
      a +
        " people finish in " +
        b +
        " days. Days for " +
        x +
        " people at equal rates?",
      1,
      "Divide total person-days by the new headcount.",
    ],
    [
      x + " km in " + b + " hours. Speed in km/h?",
      a,
      "Distance divided by time.",
    ],
    [
      "HCF of " + x + " and " + y,
      h,
      "Replace the pair with divisor and remainder until remainder is zero.",
    ],
    [
      "LCM of " + x + " and " + y,
      (x * y) / h,
      "Divide their product by HCF " + h,
    ],
    [
      "Convert binary " + x.toString(2) + " to decimal",
      x,
      "Sum the powers of two at the set bits, starting at 2⁰ on the right.",
    ],
    [
      "Mean of " + [x - c, x, x + c].join(", "),
      x,
      "Equal spacing makes the middle value the mean.",
    ],
    [
      "A bag holds " +
        c +
        " red balls and " +
        (20 - c) +
        " blue. Red probability in %?",
      c * 5,
      "Divide red count by 20 and multiply by 100.",
    ],
    [
      "Ways to assign two distinct offices to " + a + " people, one each?",
      a * (a - 1),
      "Choose one, then one of the remaining people.",
    ],
    [
      "Distinct pairs from " + a + " people?",
      (a * (a - 1)) / 2,
      "Divide ordered selections by two.",
    ],
    [
      "Next number after " + [a, a + b, a + 2 * b].join(", ") + "?",
      a + 3 * b,
      "Add " + b + " each step.",
    ],
    [
      c % 2
        ? "The " + a + " students ___ ready. (is/are)"
        : "Each of the " + a + " students ___ ready. (is/are)",
      c % 2 ? "are" : "is",
      c % 2 ? "Students is plural." : "Each takes a singular verb.",
    ],
  ][topics.indexOf(topic)];
  return { question: q, answer: String(answer), explanation: why, topic };
}
export const library =
  "Java|Python|C|C++|JavaScript|SQL|MongoDB|React|Node.js|Express|Git|GitHub|AWS|Cloud|DevOps|Docker|Kubernetes|Linux|Spring Boot|HTML|CSS|TypeScript|DSA|Data Structures|Algorithms|OOP|DBMS|Operating Systems|Computer Networks|Software Engineering|Computer Architecture|Full-Stack Development|AI|Machine Learning|Agentic AI|System Design|Quantitative Aptitude|Logical Reasoning|Communication".split(
    "|",
  );
const has = (s, k) =>
  (
    " " +
    s
      .toLowerCase()
      .replace(/[^a-z0-9+#.]+/g, " ")
      .replace(/\.(?= |$)/g, "") +
    " "
  ).includes(" " + k.toLowerCase() + " ");
export function match(p, profile) {
  const needs = [
    ...new Set([
      ...library.filter((k) => has(p.jd || "", k)),
      ...(p.requirements || "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
      ...(profile?.facts || [])
        .filter((f) => f.official && f.field === "Skills" && f.text.length < 45)
        .map((f) => f.text),
    ]),
  ];
  const matched = needs.filter((k) =>
    has([p.skills, p.resume, p.projects].join(" "), k),
  );
  return {
    matched,
    missing: needs.filter((k) => !matched.includes(k)),
    score: needs.length
      ? Math.round((100 * matched.length) / needs.length)
      : null,
  };
}
export const pretty = (o) =>
  Array.isArray(o)
    ? o.map(pretty).join("\n")
    : o && typeof o === "object"
      ? Object.entries(o)
          .map(([k, v]) => k + " — " + pretty(v))
          .join("\n")
      : String(o ?? "Unknown");
// Explicit self-practice, usable offline. No employer attribution or AI scoring.
export function rehearsal(turns, p, cfg, fit, profile, random = Math.random) {
  const pick = (a) => a[Math.floor(random() * a.length)];
  const last = turns.at(-1)?.answer || "";
  const words = last.split(/\s+/).filter((x) => x.length > 4);
  const ref =
    library.find((k) => has(last, k)) ||
    words.sort((a, b) => b.length - a.length)[0] ||
    last.slice(0, 40);
  const skill =
    pick([
      ...fit.missing,
      ...fit.matched,
      ...(p.skills || "").split(",").filter(Boolean),
    ]) || cfg.topic;
  const role = p.role || "your preferred role";
  const first = [
    "Which project best demonstrates your readiness for " + role + "?",
    "How would you apply " + skill + " in " + role + "?",
    "Which part of " + role + " would challenge you most, and why?",
  ];
  if (profile?.facts.length)
    first.push(
      "How does this sourced detail connect to your goals? “" +
        profile.facts[0].text +
        "”",
    );
  const cues =
    cfg.round === "HR"
      ? [
          "Why are you applying for " + role + "?",
          "How would you contribute to " +
            (profile?.name || p.company || "your target organisation") +
            "?",
        ]
      : first;
  const simple = [
    "Could you explain “" + ref + "” using a concrete example?",
    "What did you personally do in relation to “" + ref + "”?",
    "How would you explain “" + ref + "” to a teammate?",
  ];
  const advanced = [
    "How did you measure the impact of “" + ref + "”?",
    "What trade-off would change your decision about “" + ref + "”?",
    "What could go wrong with “" + ref + "” and how would you test for it?",
  ];
  const depth = last.split(/\s+/).length >= 20;
  const pool = last ? (depth ? advanced : simple) : cues;
  return {
    question:
      pick(pool.filter((x) => !turns.some((t) => t.question === x))) ||
      "Give a different example for " +
        skill +
        " in round " +
        (turns.length + 1) +
        ".",
    difficulty: depth ? "Follow-up" : "Foundation",
  };
}
export function review(turns) {
  return {
    mode: "Self-practice • structure only",
    revisionSheet: turns.map((t) => ({
      question: t.question,
      words: t.answer.trim().split(/\s+/).length,
      exercise: /\d/.test(t.answer)
        ? "Explain how the number was measured."
        : "Add a concrete outcome if available.",
      next: "Explain the context, your decision, an alternative and the outcome.",
    })),
  };
}
