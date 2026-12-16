import React, { useState as S, useEffect as E, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  Building2,
  FileText,
  Route,
  Network,
  Mic,
  BookOpen,
  Code2,
  Brain,
  Briefcase,
  ChartColumn,
  User,
  Menu,
  ArrowRight,
  Sparkles,
  Star,
  Compass,
  PenTool,
  Sun,
  Moon,
  MessageCircle,
  Shield,
  Orbit,
} from "lucide-react";
import { Journey } from "./hero";
import {
  rehearsal,
  review,
  match,
  library,
  pretty,
  exercise,
  topics,
} from "./logic";
import "./style.css";
const pages = [
  "Dashboard",
  "Company Intelligence Hub",
  "Résumé & job match",
  "Skill tree",
  "Career roadmap",
  "Preparation sheets",
  "Interview studio",
  "Aptitude arena",
  "Coding practice",
  "Writing studio",
  "Career coach",
  "Applications",
  "Progress",
  "Profile & privacy",
];
const icons = [
  LayoutDashboard,
  Building2,
  FileText,
  Network,
  Route,
  BookOpen,
  Mic,
  Brain,
  Code2,
  PenTool,
  MessageCircle,
  Briefcase,
  ChartColumn,
  User,
];
const empty = () => ({
  person: { minutes: 30, language: "English" },
  research: [],
  versions: [],
  tasks: [],
  jobs: [],
  sheets: [],
  attempts: [],
  interviews: [],
  messages: [],
  matches: [],
  settings: {
    topic: "Skill gaps",
    round: "Technical",
    count: 5,
    duration: 30,
    difficulty: "Adaptive",
    days: 7,
    format: "Short answer",
  },
  code: {},
  notes: {},
});
const date = (n = 0) => {
  let x = new Date();
  x.setDate(x.getDate() + n);
  return x.toLocaleDateString("sv-SE");
};
const link = (x) => (/^https:\/\//i.test(x) ? x : undefined);
const file = location.protocol === "file:";
async function request(path, data, method = data ? "POST" : "GET") {
  if (file)
    throw Error(
      "Run the included Node server to enable accounts, uploads and downloads.",
    );
  let f = data instanceof FormData,
    r = await fetch("/api/" + path, {
      method,
      headers: {
        "X-CareerNova": "1",
        ...(!f ? { "Content-Type": "application/json" } : {}),
      },
      body: f ? data : JSON.stringify(data),
    });
  if (!r.ok)
    throw Error(
      (await r.json().catch(() => ({}))).error ||
        "Service unavailable. Retry later.",
    );
  return path.startsWith("export/") ? r.blob() : r.json();
}
function Field({ label, v, set, options, area, type = "text", ...props }) {
  let Tag = area ? "textarea" : options ? "select" : "input";
  return (
    <label>
      {label}
      <Tag
        type={type}
        value={v ?? ""}
        onChange={(e) => set(e.target.value)}
        {...props}
      >
        {options?.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </Tag>
    </label>
  );
}
function Logo() {
  return (
    <strong className="logo">
      <span>
        <Orbit />
      </span>{" "}
      CareerNova <em>AI</em>
    </strong>
  );
}
function Meter({ v, label }) {
  return (
    <div className="meter">
      <b style={{ "--score": (v || 0) + "%" }}>
        <span>{v == null ? "—" : v + "%"}</span>
      </b>
      <p>{label}</p>
    </div>
  );
}
function Box({ value }) {
  return <div className="pre">{pretty(value)}</div>;
}
function App() {
  let [w, W] = S(empty),
    [page, P] = S(-1),
    [mode, M] = S(""),
    [notice, N] = S(""),
    [busy, B] = S(false),
    [menu, U] = S(false),
    [theme, T] = S(localStorage.theme || "System"),
    [auth, A] = S(false),
    [status, H] = S({}),
    [checking, setChecking] = S(!file),
    [retry, setRetry] = S(0),
    [step, F] = S(0),
    [key, K] = S(""),
    [tab, Z] = S(0);
  const rev = useRef(0),
    queue = useRef(Promise.resolve()),
    last = useRef(),
    [save, L] = S("");
  const p = w.person,
    profile = w.research[w.active || 0],
    cfg = w.settings,
    fit = match(p, profile),
    update = (x) => W((prev) => ({ ...prev, ...x })),
    person = (x) => update({ person: { ...p, ...x } }),
    settings = (x) => update({ settings: { ...cfg, ...x } });
  const go = (i) => {
    P(i);
    U(false);
    N("");
    scrollTo(0, 0);
  };
  const work = async (fn) => {
    if (busy) return;
    B(true);
    N("");
    try {
      await fn();
    } catch (e) {
      N(e.message);
    } finally {
      B(false);
    }
  };
  const enter = (x) => {
    rev.current = x.revision;
    let data = { ...empty(), ...x.state };
    last.current = data;
    W(data);
    A(true);
    K(x.key || "");
    M("");
    go(data.person.name ? 0 : 13);
  };
  E(() => {
    if (file) return;
    let current = true;
    setChecking(true);
    request("health")
      .then((data) => {
        if (current) H(data);
      })
      .catch(() => {
        if (current) H({ offline: true });
      })
      .finally(() => {
        if (current) setChecking(false);
      });
    return () => {
      current = false;
    };
  }, [retry]);
  E(() => {
    if (!mode || file || status.database || checking) return;
    const timer = setTimeout(() => setRetry((n) => n + 1), 30000);
    return () => clearTimeout(timer);
  }, [mode, checking, status.database]);
  E(() => {
    if (file) return;
    request("state")
      .then(enter)
      .catch(() => {});
    if ("serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  E(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.theme = theme;
  }, [theme]);
  E(() => {
    if (!auth || last.current === w) return;
    L("Saving…");
    const t = setTimeout(() => {
      queue.current = queue.current.then(async () => {
        try {
          const x = await request(
            "state",
            { revision: rev.current, state: w },
            "PUT",
          );
          rev.current = x.revision;
          last.current = w;
          L("Saved");
        } catch (e) {
          L("Unsaved");
          N(e.message);
        }
      });
    }, 280);
    return () => clearTimeout(t);
  }, [w, auth]);
  E(() => {
    const f = (e) => {
      if (auth && w !== last.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", f);
    return () => window.removeEventListener("beforeunload", f);
  }, [auth, w]);
  const act = (a, x = {}) => {
    if (!auth)
      throw Error(
        "Sign in on the connected website for live research and AI. Guest practice stays in this tab.",
      );
    if (["profile", "discover"].includes(a)) return request("agent/" + a, x);
    if (a === "rounds")
      return request("agent/rounds", { profile, consent: true });
    if (!p.consent)
      throw Error("Enable Gemini consent in Profile & privacy first.");
    if (a !== "rounds" && (!p.role || !p.skills || !(Number(p.minutes) > 0)))
      throw Error("Add a role, skills and daily minutes in Profile & privacy.");
    return request("agent/" + a, {
      person: p,
      profile: profile || { role: p.role, name: p.company, facts: [] },
      match: fit,
      analysis: w.analysis,
      settings: cfg,
      history: [...w.attempts.slice(-10), ...w.interviews.slice(0, 3)],
      recent: [
        ...w.sheets
          .slice()
          .reverse()
          .flatMap((s) => s.rows.map((q) => q.question)),
        ...w.interviews
          .slice()
          .reverse()
          .flatMap((s) => s.turns.map((q) => q.question)),
      ].slice(-100),
      consent: true,
      seed: crypto.randomUUID(),
      ...x,
    });
  };
  const downloads = (name, text) =>
    auth ? (
      <div className="row">
        {["PDF", "DOCX"].map((k) => (
          <button
            key={k}
            onClick={() =>
              work(async () => {
                const b = await request("export/" + k.toLowerCase(), { text }),
                  l = document.createElement("a");
                l.href = URL.createObjectURL(b);
                l.download = name + "." + k.toLowerCase();
                l.click();
                setTimeout(() => URL.revokeObjectURL(l.href), 15000);
              })
            }
          >
            ↓ {k}
          </button>
        ))}
      </div>
    ) : (
      <small>Sign in for PDF and DOCX</small>
    );
  const add = (title, n = 0) => {
    if (title.trim()) {
      update({
        tasks: [...w.tasks, { title, date: date(n), minutes: p.minutes }],
      });
      N("Added to your roadmap.");
    }
  };
  const props = {
    w,
    p,
    person,
    update,
    auth,
    go,
    work,
    act,
    profile,
    cfg,
    settings,
    fit,
    N,
    downloads,
    add,
    status,
  };
  const messages = (
    <>
      {busy && <div className="loading" />}
      {notice && (
        <button role="alert" className="notice" onClick={() => N("")}>
          {notice}　×
        </button>
      )}
    </>
  );
  if (page < 0)
    return (
      <div className="landing">
        {messages}
        <header>
          <Logo />
          <div className="row">
            <button onClick={() => (file ? go(7) : M("login"))}>
              {file ? "Practise" : "Sign in"}
            </button>
            <button
              className="primary"
              onClick={() => (file ? go(0) : M("register"))}
            >
              Get started <ArrowRight />
            </button>
          </div>
        </header>
        <div className="hero">
          <div>
            <em>✦　YOUR PERSONAL CAREER COACH</em>
            <h1>
              Discover your
              <br />
              potential.
              <br />
              <span>Build your future.</span>
            </h1>
            <p>
              Turn a job description into a focused practice plan. Research the
              company, close skill gaps and rehearse your interview in one
              workspace.
            </p>
            <div className="row">
              <button
                className="primary"
                onClick={() => (file ? go(0) : M("register"))}
              >
                Start my career journey <ArrowRight />
              </button>
              <button onClick={() => go(0)}>Explore as guest</button>
            </div>
            {file && (
              <small>
                Offline preview • Use the Node project for accounts, live
                research, AI and exports.
              </small>
            )}
          </div>
          <div
            className="art"
            onPointerMove={(e) =>
              (e.currentTarget.style.transform =
                "perspective(900px) rotateY(" +
                (e.clientX / innerWidth - 0.7) * 22 +
                "deg)")
            }
            onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
          >
            <Journey />
            <button onClick={() => go(1)}>
              <Building2 />
              Company insights
            </button>
            <button onClick={() => go(6)}>
              <Mic />
              Mock interview
            </button>
          </div>
        </div>
        <div className="strip">
          {[2, 4, 5, 7].map((n, i) => {
            let I = icons[n];
            return (
              <button key={n} onClick={() => go(n)}>
                <I />
                <div>
                  <b>{pages[n]}</b>
                  <small>
                    {
                      [
                        "Spot missing skills",
                        "Set daily goals",
                        "Build a worksheet",
                        "Train calculation speed",
                      ][i]
                    }
                  </small>
                </div>
                <ArrowRight />
              </button>
            );
          })}
        </div>
        <footer>
          CareerNova AI　 /　 Private by design • Guest work clears on reload •
          Students and professionals
        </footer>
        {mode && (
          <dialog open>
            <button
              className="close"
              onClick={() => {
                M("");
                N("");
              }}
            >
              ×
            </button>
            <Logo />
            <h2>
              {mode === "login"
                ? "Welcome back"
                : mode === "reset"
                  ? "Reset password"
                  : "Create account"}
            </h2>
            {file || !status.database ? (
              <div aria-live="polite">
                <p>
                  {file
                    ? "Open the hosted website to sign in."
                    : checking
                      ? "Checking account access… The server may take a moment to wake up."
                      : status.offline
                        ? "The server could not be reached. Check your connection and try again."
                        : "The account database is unavailable. Sign-in and registration will resume once it connects."}
                </p>
                {!file && (
                  <button
                    disabled={checking}
                    onClick={() => setRetry((n) => n + 1)}
                  >
                    Retry connection
                  </button>
                )}
                <button
                  className="primary"
                  onClick={() => {
                    M("");
                    go(0);
                  }}
                >
                  Continue as guest
                </button>
                <small>Guest progress clears when you reload.</small>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const d = Object.fromEntries(new FormData(e.target));
                  work(async () => enter(await request("auth/" + mode, d)));
                }}
              >
                <label>
                  Email
                  <input
                    type="email"
                    autoComplete="email"
                    name="email"
                    required
                  />
                </label>
                <label>
                  {mode === "reset" ? "New password" : "Password"}
                  <input
                    type="password"
                    name="password"
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    minLength="10"
                    placeholder="10 or more characters"
                    required
                  />
                </label>
                {mode === "register" && status.invite && (
                  <label>
                    Registration code
                    <input type="password" name="invite" required />
                  </label>
                )}
                {mode === "reset" && (
                  <label>
                    Recovery key
                    <input name="recovery" required />
                  </label>
                )}
                {mode === "login" && (
                  <small>
                    Use your CareerNova account. First visit? Choose Create
                    account.
                  </small>
                )}
                <button disabled={busy} className="primary">
                  {busy ? "Please wait…" : "Continue →"}
                </button>
              </form>
            )}
            {status.database && (
              <>
                <button
                  onClick={() => {
                    N("");
                    M(mode === "login" ? "register" : "login");
                  }}
                >
                  {mode === "login" ? "Create account" : "Sign in"}
                </button>
                <button
                  onClick={() => {
                    N("");
                    M("reset");
                  }}
                >
                  Forgot password
                </button>
              </>
            )}
          </dialog>
        )}
      </div>
    );
  const View = [
    Dashboard,
    Hub,
    Resume,
    Tree,
    Plan,
    Sheets,
    Studio,
    Arena,
    Coding,
    Writing,
    Coach,
    Jobs,
    Dashboard,
    Profile,
  ][page];
  return (
    <div className={"shell " + (menu ? "toggle" : "")}>
      {messages}
      <aside>
        <Logo />
        {pages.map((s, i) => {
          const I = icons[i];
          return (
            <React.Fragment key={s}>
              {[0, 4, 9].includes(i) && (
                <em>
                  {i === 0 ? "WORKSPACE" : i === 4 ? "PREPARATION" : "CAREER"}
                </em>
              )}
              <button
                title={s}
                className={i === page ? "active" : ""}
                onClick={() => go(i)}
              >
                <I />
                <span>{s}</span>
              </button>
            </React.Fragment>
          );
        })}
      </aside>
      <div className="body">
        <header>
          <button aria-label="Toggle menu" onClick={() => U(!menu)}>
            <Menu />
          </button>
          <b>{profile?.name || p.role || "Career workspace"}</b>
          <div className="row">
            <small>{auth ? save : "Guest • tab only"}</small>
            <button
              aria-label="Change theme"
              onClick={() => T(theme === "Light" ? "Dark" : "Light")}
            >
              {theme === "Light" ? <Moon /> : <Sun />}
            </button>
            <button
              disabled={auth && save === "Saving…"}
              onClick={() =>
                work(async () => {
                  if (auth) {
                    await request("auth/logout", {});
                    location.reload();
                  } else {
                    go(-1);
                    M(file ? "" : "login");
                  }
                })
              }
            >
              {auth ? "Sign out" : file ? "Home" : "Sign in"}
            </button>
          </div>
        </header>
        <main key={page}>
          {key && (
            <section>
              Save your one-time recovery key privately before leaving.{" "}
              <code>{key}</code>
              <button onClick={() => K("")}>I saved it</button>
            </section>
          )}
          <em>CAREERNOVA　 /　 {String(page + 1).padStart(2, "0")}</em>
          <h2>
            {page === 0
              ? "Welcome" + (p.name ? ", " + p.name : "") + "."
              : pages[page]}
          </h2>
          <View {...props} theme={theme} T={T} last={last} />
        </main>
      </div>
    </div>
  );
}
function Profile({ p, person, auth, work, status, T, theme, go, last, w }) {
  let [step, set] = S(0);
  const views = [
    {
      name: "Name",
      education: "Degree, major and grades",
      year: "Academic and graduation year",
      projects: "Projects",
      certifications: "Certifications",
      experience: "Experience",
      achievements: "Achievements",
      skills: "Skills, comma separated",
    },
    {
      role: "Target role",
      company: "Target company",
      location: "Location",
      interests: "Interests",
      programming: "Programming language",
      minutes: "Daily minutes",
      timeline: "Target date",
      interview: "Next interview",
      schedule: "Academic schedule",
      language: "Coaching language",
    },
    { assessment: "Assessment history", performance: "Interview history" },
  ];
  return (
    <>
      <div className="row">
        {["Background", "Career goals", "Settings & help"].map((t, i) => (
          <button
            key={t}
            onClick={() => set(i)}
            className={i === step ? "active" : ""}
          >
            {i + 1}. {t}
          </button>
        ))}
      </div>
      <section>
        <progress max="3" value={step + 1} />
        <div className="grid">
          {Object.entries(views[step]).map(([k, t]) => (
            <Field
              key={k}
              label={t}
              v={p[k]}
              set={(v) => person({ [k]: v })}
              options={k === "language" ? ["English", "Tamil"] : null}
              type={
                k === "minutes"
                  ? "number"
                  : ["interview", "timeline"].includes(k)
                    ? "date"
                    : "text"
              }
            />
          ))}
        </div>
        <label>
          <input
            type="checkbox"
            checked={!!p.consent}
            onChange={(e) => person({ consent: e.target.checked })}
          />{" "}
          Allow Gemini to process my profile, résumé, job text and activity for
          AI coaching. Remove private contact details. Free AI services may use
          inputs to improve models.
        </label>
        <button
          className="primary"
          onClick={() => (step === 2 ? go(0) : set(step + 1))}
        >
          {step === 2 ? "Finish" : "Next →"}
        </button>
      </section>
      {step === 2 && (
        <section>
          <Field
            label="Theme"
            v={theme}
            set={T}
            options={["System", "Light", "Dark"]}
          />
          <h3>Privacy & help</h3>
          <p>
            Start with your résumé and a job description. Choose a company, then
            build a plan. Signed-in edits save to MongoDB. Guest data clears on
            reload. Research sends only your query to Tavily and evidence to
            Gemini. Microphone transcription may use browser services. No
            messages or applications are sent.
          </p>
          <Box value={status} />
          {auth && (
            <button
              onClick={() =>
                work(async () => {
                  if (confirm("Permanently delete your entire account?")) {
                    await request("state", undefined, "DELETE");
                    last.current = w;
                    location.reload();
                  }
                })
              }
            >
              Delete my account
            </button>
          )}
        </section>
      )}
    </>
  );
}
function Dashboard({ w, p, fit, go }) {
  let done = w.tasks.filter((t) => t.done),
    ok = w.attempts.filter((t) => t.ok),
    xp = done.length * 20 + ok.length * 5 + w.interviews.length * 30;
  let days = Array.from({ length: 7 }, (_, i) => date(i - 6)),
    records = w.attempts
      .map((t) => t.date)
      .concat(
        done.map((t) => t.completed),
        w.interviews.map((t) => t.date),
      ),
    counts = days.map((d) => records.filter((x) => x === d).length);
  let streak = 0;
  while (records.includes(date(-streak))) streak++;
  return (
    <>
      <section className="banner">
        <div>
          <em>YOUR NEXT STEP</em>
          <h2>{p.role || "Find your direction"}</h2>
          <p>
            {w.tasks.find((t) => !t.done)?.title ||
              "Match your résumé against a role to build a focused plan."}
          </p>
          <button
            className="primary"
            onClick={() => go(w.tasks.some((t) => !t.done) ? 4 : 2)}
          >
            {w.tasks.some((t) => !t.done) ? "Continue plan" : "Analyse résumé"}{" "}
            →
          </button>
        </div>
        <Journey />
      </section>
      <div className="grid">
        <section>
          <h3>Skill coverage</h3>
          <Meter v={fit.score} label="Keyword estimate" />
          <button onClick={() => go(3)}>Explore tree →</button>
        </section>
        <section>
          <h3>Last seven days</h3>
          <div className="bars">
            {counts.map((n, i) => (
              <div key={i} title={days[i] + " • " + n}>
                <b>{n}</b>
                <i style={{ height: 4 + (76 * n) / Math.max(1, ...counts) }} />
                {days[i].slice(-2)}
              </div>
            ))}
          </div>
          <small>Attempts, tasks and interviews</small>
        </section>
        <section>
          <h3>Milestones</h3>
          <h2>{xp} XP</h2>Level {1 + Math.floor(xp / 100)} · {streak} day streak
          <progress value={xp % 100} max="100" />
          <small>
            5 XP per correct answer, 20 per finished task, 30 per reviewed
            interview
          </small>
          {xp >= 100 && <em>★ First 100 XP</em>}
        </section>
      </div>
      <div className="grid">
        {[
          [
            7,
            "Accuracy",
            w.attempts.length
              ? Math.round((ok.length / w.attempts.length) * 100) + "%"
              : "—",
          ],
          [4, "Tasks complete", done.length + " / " + w.tasks.length],
          [11, "Applications", w.jobs.length],
          [6, "Interview reviews", w.interviews.length],
          [2, "Résumé versions", w.versions.length],
          [1, "Companies", w.research.length],
        ].map(([i, t, v]) => (
          <button key={i} onClick={() => go(i)}>
            {t}　{v} →
          </button>
        ))}
      </div>
      <p>
        Next interview • {p.interview || "Add a date in Profile"}　 Target •{" "}
        {p.company || "Choose a company"}
      </p>
    </>
  );
}
function Hub({
  w,
  p,
  profile: c,
  update,
  work,
  act,
  go,
  downloads,
  fit,
  N,
  status,
}) {
  let [form, set] = S({
      name: p.company || c?.name || "",
      role: p.role || c?.role || "",
      location: p.location || c?.location || "",
      domain: "",
    }),
    [options, O] = S([]),
    [group, G] = S("Profile"),
    [rounds, R] = S(null);
  function select(i, records = w.research) {
    let a = records[i];
    R(null);
    update({
      analysis: null,
      research: records,
      active: i,
      person: {
        ...p,
        company: a.name,
        role: a.role,
        location: a.location,
        jd: a.jd || "",
        requirements: a.requirements || "",
      },
    });
  }
  const load = (x) =>
    work(async () => {
      let r = await act("profile", x);
      if (r.stale) {
        N("Refresh failed. Showing dated snapshot.");
        return;
      }
      r.jd = x.jd || (!p.company || p.company === r.name ? p.jd : "");
      r.requirements = x.requirements || "";
      select(0, [r, ...w.research].slice(0, 20));
      O([]);
      G("Profile");
    });
  const groups = {
    Hiring: [
      "Graduate hiring",
      "Internships",
      "Eligibility",
      "Skills",
      "Certifications",
      "Experience",
      "Salary",
      "Stipend",
      "Deadline",
      "Opening",
      "Rounds",
      "Reported question",
    ],
    News: ["News", "Achievements"],
    Timeline: ["History", "Founded"],
  };
  return (
    <>
      <section>
        <em>LIVE SEARCH • TAVILY + GEMINI</em>
        <div className="grid">
          {["name", "role", "location"].map((k) => (
            <Field
              key={k}
              label={
                { name: "Company", role: "Target role", location: "Location" }[
                  k
                ]
              }
              v={form[k]}
              set={(v) => {
                set({ ...form, [k]: v, domain: "" });
                O([]);
              }}
            />
          ))}
        </div>
        <button
          className="primary"
          onClick={() =>
            work(async () => {
              if (!form.name || !form.role || !form.location)
                throw Error("Enter the company, role and location.");
              let rows = await act("discover", form);
              O(rows);
              if (!rows.length)
                N("No domains found. Enter the official domain below.");
            })
          }
        >
          Find company →
        </button>
        <small>
          Search sends these three fields to Tavily. Confirm the official domain
          to distinguish similarly named companies. An uncached search and
          report can use six credits.
        </small>
        {options.map((a) => (
          <p key={a.domain}>
            <a href={link(a.url)} target="_blank" rel="noreferrer">
              {a.title}
            </a>{" "}
            <button onClick={() => load({ ...form, domain: a.domain })}>
              Confirm {a.domain}
            </button>
          </p>
        ))}
        <details>
          <summary>Enter a known official domain</summary>
          <Field
            label="Domain without https://"
            v={form.domain}
            set={(v) => set({ ...form, domain: v.trim().toLowerCase() })}
          />
          <button onClick={() => load(form)}>Research this domain</button>
        </details>
        {!status.search && (
          <small>
            Live search unavailable until Tavily is configured on the server.
          </small>
        )}
      </section>
      {c && (
        <>
          <div className="row">
            {w.research.map((a, i) => (
              <button key={i} onClick={() => select(i)}>
                {a.saved ? "★ " : ""}
                {a.name} · {a.role}
              </button>
            ))}
          </div>
          <section>
            <em>{c.domain}</em>
            <h2>{c.name}</h2>
            {c.role} · {c.location}
            <p>
              Snapshot from {new Date(c.time).toLocaleString()}. Excerpts
              checked against search snippets. Verify dates and current
              vacancies at source.
            </p>
            <div className="row">
              <button
                onClick={() =>
                  update({
                    research: w.research.map((a) =>
                      a === c ? { ...a, saved: !a.saved } : a,
                    ),
                  })
                }
              >
                {c.saved ? "★ Saved" : "☆ Save company"}
              </button>
              <button onClick={() => load({ ...c, refresh: true })}>
                Refresh research
              </button>
              {downloads("Research", pretty(c))}
            </div>
            <div className="row">
              {[2, 5, 6, 4].map((i) => (
                <button key={i} onClick={() => go(i)}>
                  {pages[i]} →
                </button>
              ))}
            </div>
          </section>
          <div className="row">
            {["Profile", "Timeline", "News", "Hiring", "Compare"].map((t) => (
              <button
                className={t === group ? "active" : ""}
                key={t}
                onClick={() => G(t)}
              >
                {t}
              </button>
            ))}
          </div>
          {group === "Compare" ? (
            <section className="scroll">
              <table>
                <tbody>
                  {[
                    "Company",
                    "Coverage",
                    "Domains",
                    "Products",
                    "Skills",
                    "Eligibility",
                    "Rounds",
                    "Salary",
                    "Internships",
                    "Growth",
                  ].map((k) => (
                    <tr key={k}>
                      <th>{k}</th>
                      {w.research.map((a, i) => (
                        <td key={i}>
                          {k === "Company" ? (
                            a.name +
                            " • " +
                            a.role +
                            " • " +
                            new Date(a.time).toLocaleDateString()
                          ) : k === "Coverage" ? (
                            <Meter
                              v={
                                match(
                                  {
                                    ...p,
                                    jd: a.jd,
                                    requirements: a.requirements,
                                  },
                                  a,
                                ).score
                              }
                              label="Estimate"
                            />
                          ) : (
                            a.facts
                              .filter((f) => f.field === k)
                              .map((f) => f.text)
                              .join(" ") || "Unknown"
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ) : (
            <>
              {group === "Hiring" && (
                <section>
                  Patterns vary by location, campus and cycle.{" "}
                  <button
                    onClick={() => work(async () => R(await act("rounds")))}
                  >
                    Map reported rounds
                  </button>
                  {rounds && (
                    <Box
                      value={rounds.length ? rounds : "No supported rounds"}
                    />
                  )}
                </section>
              )}
              <div className="grid">
                {c.facts
                  .filter((f) =>
                    group === "Profile"
                      ? !Object.values(groups).flat().includes(f.field)
                      : groups[group].includes(f.field),
                  )
                  .sort((a, b) =>
                    group === "Timeline"
                      ? (a.text.match(/\d{4}/)?.[0] || 0) -
                        (b.text.match(/\d{4}/)?.[0] || 0)
                      : Date.parse(b.date) - Date.parse(a.date),
                  )
                  .map((f, i) => (
                    <section key={i}>
                      <em>{f.field}</em>
                      <p>{f.text}</p>
                      <a href={link(f.url)} target="_blank" rel="noreferrer">
                        {f.status} ↗
                      </a>
                      <small>{f.date || "Publication date unknown"}</small>
                    </section>
                  ))}
              </div>
              <details>
                <summary>Missing evidence</summary>
                {c.missing.join(", ")}
              </details>
            </>
          )}
        </>
      )}
    </>
  );
}
function Resume({
  w,
  p,
  person,
  update,
  fit,
  auth,
  act,
  work,
  downloads,
  go,
  profile,
  add,
}) {
  const [undo, Undo] = S([]),
    [redo, Redo] = S([]);
  const sections = (p.resume || "").split(/\n\s*\n/).filter(Boolean);
  function revise(v) {
    Undo([...undo.slice(-20), p.resume || ""]);
    Redo([]);
    save({ resume: v });
  }
  let [proposal, D] = S(null),
    [template, T] = S("Classic");
  function save(x) {
    update({
      person: { ...p, ...x },
      research: w.research.map((a) =>
        a === profile
          ? {
              ...a,
              ...Object.fromEntries(
                Object.entries(x).filter(([k]) =>
                  ["jd", "requirements"].includes(k),
                ),
              ),
            }
          : a,
      ),
      analysis: null,
      matches: [],
    });
  }
  const fileInput = (k) =>
    auth && (
      <input
        aria-label={"Upload " + k}
        type="file"
        accept=".pdf,.docx"
        onChange={(e) => {
          const d = new FormData();
          d.append("file", e.target.files[0]);
          work(async () => save({ [k]: (await request("extract", d)).text }));
        }}
      />
    );
  return (
    <>
      <div className="grid">
        <section>
          <em>01　RÉSUMÉ</em>
          {fileInput("resume")}
          <Field area rows="10" label="Résumé text" v={p.resume} set={revise} />
          <button
            onClick={() =>
              revise(
                [
                  p.name,
                  ...[
                    "education",
                    "skills",
                    "projects",
                    "certifications",
                    "experience",
                    "achievements",
                  ]
                    .filter((k) => p[k])
                    .map((k) => k.toUpperCase() + "\n" + p[k]),
                ].join("\n\n"),
              )
            }
          >
            Build from profile
          </button>
          <button
            onClick={() =>
              update({
                versions: [p.resume, ...w.versions]
                  .filter(Boolean)
                  .slice(0, 15),
              })
            }
          >
            Save version
          </button>
        </section>
        <section>
          <em>02　JOB DESCRIPTION</em>
          {fileInput("jd")}
          <Field
            area
            rows="6"
            label="Job description"
            v={p.jd}
            set={(jd) => save({ jd })}
          />
          <Field
            label="Additional required skills, comma separated"
            v={p.requirements}
            set={(requirements) => save({ requirements })}
          />
          <button
            className="primary"
            onClick={() =>
              work(async () => {
                if (!p.resume || !p.jd)
                  throw Error("Add both documents first.");
                update({ analysis: await act("analyze") });
              })
            }
          >
            AI review
          </button>
          <button
            onClick={() =>
              work(async () => {
                if (!p.resume) throw Error("Add a résumé first.");
                D(await act("tailor"));
              })
            }
          >
            Tailor résumé
          </button>
        </section>
      </div>
      <section>
        <Meter v={fit.score} label="Skill coverage" />
        <p>Matched • {fit.matched.join(", ") || "None yet"}</p>
        <p>Missing • {fit.missing.join(", ") || "None identified"}</p>
        <small>
          Résumé, project and self-reported keyword matches divided by
          recognized job and official skill keywords. Eligibility unconfirmed.
          This does not establish proficiency.
        </small>
        <button onClick={() => go(4)}>Build roadmap →</button>
        <button onClick={() => go(5)}>Practise gaps →</button>
        <button
          onClick={() =>
            work(async () => {
              for (let k of [
                "resume",
                "jd",
                "education",
                "projects",
                "certifications",
                "assessment",
                "performance",
              ])
                if (!p[k]?.trim())
                  throw Error(
                    "Complete " +
                      k +
                      " in your profile or documents. Use “none” or “unknown” if appropriate.",
                  );
              let result = await act("match");
              update({
                matches: [
                  { role: p.role, company: p.company, result },
                  ...w.matches,
                ].slice(0, 8),
              });
            })
          }
        >
          Review eligibility & priorities
        </button>
        {w.analysis && (
          <>
            <Box value={w.analysis} />
            {w.analysis.gaps.map(
              (g, i) =>
                g?.skill && (
                  <button
                    key={i}
                    onClick={() => add(g.skill + " • " + pretty(g.exercise))}
                  >
                    Plan {pretty(g.skill)}
                  </button>
                ),
            )}
          </>
        )}
        {w.matches.map((m, i) => (
          <details key={i} open={i === 0}>
            <summary>
              {m.company} • {m.role} • Self-listed skill coverage
            </summary>
            <Box value={m.result} />
          </details>
        ))}
      </section>
      <div className="grid">
        <section>
          <button
            disabled={!undo.length}
            onClick={() => {
              save({ resume: undo.at(-1) });
              Undo(undo.slice(0, -1));
              Redo([...redo, p.resume]);
            }}
          >
            Undo
          </button>
          <button
            disabled={!redo.length}
            onClick={() => {
              save({ resume: redo.at(-1) });
              Redo(redo.slice(0, -1));
              Undo([...undo, p.resume]);
            }}
          >
            Redo
          </button>
          {sections.length > 1 && (
            <details>
              <summary>Reorder paragraphs</summary>
              {sections.map((b, i) => (
                <article
                  key={i}
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData("text/plain", String(i))
                  }
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    let j = Number(e.dataTransfer.getData("text/plain"));
                    if (!Number.isInteger(j) || !sections[j]) return;
                    let reordered = sections.slice();
                    reordered.splice(i, 0, ...reordered.splice(j, 1));
                    revise(reordered.join("\n\n"));
                  }}
                >
                  {b.slice(0, 45)}{" "}
                  <button
                    disabled={!i}
                    onClick={() => {
                      let arr = sections.slice();
                      arr.splice(i - 1, 0, ...arr.splice(i, 1));
                      revise(arr.join("\n\n"));
                    }}
                  >
                    ↑
                  </button>
                </article>
              ))}
            </details>
          )}
          <Field
            label="Preview style"
            options={["Classic", "Editorial"]}
            v={template}
            set={T}
          />
          <div className={"paper " + template}>
            {p.resume || "Your résumé preview"}
          </div>
          {downloads("Resume", p.resume || "")}
        </section>
        <section>
          {proposal && (
            <>
              <h3>Proposed edit</h3>
              <Box value={proposal.changes} />
              <Field
                label="Check all facts before accepting"
                area
                rows="12"
                v={proposal.text}
                set={(text) => D({ ...proposal, text })}
              />
              <button
                onClick={() => {
                  update({
                    versions: [p.resume, ...w.versions],
                    person: { ...p, resume: proposal.text },
                  });
                  D(null);
                }}
              >
                Approve edit
              </button>
              <button onClick={() => D(null)}>Discard</button>
            </>
          )}
          <h3>Version history</h3>
          {w.versions.map((v, i) => (
            <details key={i}>
              <summary>Version {w.versions.length - i}</summary>
              <Box value={v} />
              <button onClick={() => save({ resume: v })}>Restore</button>
            </details>
          ))}
          <button
            onClick={() => {
              if (confirm("Remove résumé text, versions and analysis?")) {
                D(null);
                Undo([]);
                Redo([]);
                update({
                  person: { ...p, resume: "" },
                  analysis: null,
                  versions: [],
                  matches: [],
                });
              }
            }}
          >
            Delete résumé
          </button>
        </section>
      </div>
    </>
  );
}
function Tree({ w, fit, settings, go, act, work, add, update, cfg }) {
  let [k, K] = S(fit.missing[0] || "Java"),
    [card, C] = S(null);
  return (
    <>
      <div className="row tree">
        {[...new Set([...fit.missing, ...library])].map((t) => (
          <button
            key={t}
            className={k === t ? "active" : ""}
            onClick={() => {
              K(t);
              C(null);
            }}
          >
            {t}{" "}
            {w.attempts.some((q) => q.topic === t)
              ? "• Practising"
              : fit.missing.includes(t)
                ? "• Gap"
                : fit.matched.includes(t)
                  ? "• Assess"
                  : " "}
          </button>
        ))}
      </div>
      <section>
        <h2>{k}</h2>
        <button
          onClick={() => work(async () => C(await act("learn", { skill: k })))}
        >
          Teach me & create flashcards
        </button>
        <button onClick={() => add("Review " + k)}>Add to plan</button>
        <button
          onClick={() => {
            settings({ topic: k });
            go(5);
          }}
        >
          Practise →
        </button>
        <a
          href={
            "https://www.khanacademy.org/search?page_search_query=" +
            encodeURIComponent(k)
          }
          target="_blank"
          rel="noreferrer"
        >
          Search Khan Academy ↗
        </a>
        {card && (
          <>
            <Box
              value={[
                card.overview,
                card.prerequisites,
                card.steps,
                card.exercise,
              ]}
            />
            {card.flashcards.map((f, i) => (
              <details key={i}>
                <summary>{f.front}</summary>
                {f.back}
              </details>
            ))}
            <details>
              <summary>{pretty(card.assessment)}</summary>
              {pretty(card.answer)}
            </details>
          </>
        )}
      </section>
    </>
  );
}
function Plan({ w, p, cfg, settings, fit, act, work, update, add, downloads }) {
  let [t, T] = S(""),
    n = Number(cfg.days),
    tasks = w.tasks;
  function edit(i, x) {
    update({ tasks: tasks.map((a, j) => (j === i ? { ...a, ...x } : a)) });
  }
  function build(ai) {
    work(async () => {
      if (!Number.isInteger(n) || n < 1 || n > 90)
        throw Error("Choose 1 to 90 days.");
      let gaps = [
          ...new Set([
            ...w.attempts
              .filter((q) => !q.ok)
              .slice(-3)
              .map((q) => q.topic),
            ...fit.missing,
            cfg.topic,
          ]),
        ],
        rows = [];
      if (ai)
        for (let i = 1; i <= n; i += 7) {
          let end = Math.min(n, i + 6);
          const week = await act("plan", {
            start: i,
            end,
            previous: rows.slice(-2),
          });
          if (week.length !== end - i + 1)
            throw Error("Incomplete week. Retry.");
          rows.push(...week);
        }
      let draft = Array.from({ length: n }, (_, i) => ({
        generated: true,
        date: date(i),
        minutes: p.minutes,
        title: ai
          ? pretty(rows[i])
          : [
              "Review the fundamentals of ",
              "Solve two exercises on ",
              "Explain a project using ",
              "Run a mock interview on ",
            ][i % 4] + gaps[i % gaps.length],
      }));
      update({
        tasks: [...tasks.filter((t) => !t.generated || t.done), ...draft],
      });
    });
  }
  return (
    <>
      <section>
        <Field
          label="Plan length • 1, 3, 7, 15, 30 or custom days"
          type="number"
          v={n}
          set={(days) => settings({ days })}
        />
        <button onClick={() => build(false)}>Plan from gaps & mistakes</button>
        <button onClick={() => build(true)}>Generate AI roadmap</button>
        <button onClick={() => update({ paused: !w.paused })}>
          {w.paused ? "Resume" : "Pause for exams"}
        </button>
        <small>
          Regeneration replaces unfinished generated tasks. Completed and
          personal tasks stay.
        </small>
        <Field label="Personal task" v={t} set={T} />
        <button
          onClick={() => {
            add(t);
            T("");
          }}
        >
          Add task
        </button>
        {downloads("Roadmap", pretty(tasks))}
      </section>
      <div className="timeline">
        {tasks.map((a, i) => (
          <section key={i}>
            <label>
              <input
                disabled={w.paused}
                type="checkbox"
                checked={!!a.done}
                onChange={(e) =>
                  edit(i, {
                    done: e.target.checked,
                    completed: e.target.checked ? date() : null,
                  })
                }
              />
              {a.done ? "Completed" : "Day " + (i + 1)}
            </label>
            <Box value={a.title} />
            <div className="row">
              <Field
                label="Date"
                type="date"
                v={a.date}
                set={(date) => edit(i, { date })}
              />
              <Field
                label="Minutes"
                type="number"
                v={a.minutes}
                set={(minutes) => edit(i, { minutes })}
              />
              <button
                onClick={() =>
                  update({ tasks: tasks.filter((_, j) => i !== j) })
                }
              >
                Remove
              </button>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
function Config({ cfg, settings }) {
  return (
    <div className="grid">
      {Object.entries({
        round: [
          "Technical",
          "Company awareness",
          "Quantitative aptitude",
          "Logical",
          "Verbal",
          "Java",
          "DSA",
          "Coding",
          "SQL",
          "Core CS",
          "AI and ML",
          "DevOps",
          "HR",
          "Project",
          "Behavioural",
          "Managerial",
          "Previous mistakes",
        ],
        topic: null,
        difficulty: ["Adaptive", "Easy", "Medium", "Hard"],
        count: ["1", "3", "5", "10", "15", "20"],
        duration: null,
        format: ["Short answer", "Multiple choice", "Worked problem", "Code"],
      }).map(([k, options]) => (
        <Field
          key={k}
          label={{ count: "Questions", duration: "Minutes" }[k] || k}
          v={cfg[k]}
          options={options}
          set={(v) => settings({ [k]: v })}
        />
      ))}
    </div>
  );
}
function Sheets(props) {
  let { w, p, cfg, act, work, update, downloads, profile } = props;
  const [show, SKey] = S(false);
  function create(local) {
    work(async () => {
      let rows = [];
      if (local) {
        const seen = new Set(
          w.sheets.slice(0, 3).flatMap((s) => s.rows.map((q) => q.question)),
        );
        for (let i = 0; i < Number(cfg.count); i++) {
          const topic = topics.includes(cfg.topic)
            ? cfg.topic
            : topics[1 + (i % 19)];
          let q;
          for (let j = 0; j < 30; j++) {
            q = exercise(
              topic,
              cfg.difficulty === "Hard"
                ? 3
                : cfg.difficulty === "Medium"
                  ? 2
                  : 1,
            );
            if (!seen.has(q.question)) break;
          }
          seen.add(q.question);
          rows.push(q);
        }
      } else {
        rows = await act("sheet");
      }
      update({
        sheets: [
          {
            name: local
              ? "Generated maths"
              : (profile?.name || p.role) +
                " • " +
                cfg.round +
                " • " +
                cfg.topic,
            date: date(),
            rows,
          },
          ...w.sheets,
        ].slice(0, 30),
      });
    });
  }
  return (
    <>
      <section>
        <Config {...props} />
        <button className="primary" onClick={() => create(false)}>
          Generate AI sheet
        </button>
        <button onClick={() => create(true)}>New maths worksheet</button>
        <label>
          <input
            type="checkbox"
            checked={show}
            onChange={(e) => SKey(e.target.checked)}
          />{" "}
          Include answer key in exports
        </label>
        <small>
          Generated practice only. Reported questions appear separately in the
          company hub. Maths worksheets use local arithmetic generators.
        </small>
      </section>
      {w.sheets.map((s, i) => (
        <section key={s.name + i}>
          <h3>
            {s.name} • {s.date}
          </h3>
          {downloads(
            "Practice",
            s.name +
              " • Generated practice\n" +
              s.rows
                .map(
                  (q, j) =>
                    j +
                    1 +
                    ". " +
                    q.question +
                    (show ? "\n" + q.answer + "\n" + q.explanation : ""),
                )
                .join("\n\n"),
          )}
          {s.rows.map((q, j) => (
            <details key={j + q.question}>
              <summary>
                {j + 1}. {q.question}
              </summary>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  let answer = e.target.elements.response.value;
                  work(async () => {
                    let grade =
                      s.name === "Generated maths"
                        ? {
                            score: answer.trim() === q.answer ? 100 : 0,
                            feedback: q.explanation,
                          }
                        : await act("grade", { exercise: q, answer });
                    update({
                      sheets: w.sheets.map((a, k) =>
                        i === k
                          ? {
                              ...s,
                              rows: s.rows.map((r, l) =>
                                l === j
                                  ? { ...q, grade, answerGiven: answer }
                                  : r,
                              ),
                            }
                          : a,
                      ),
                      attempts: [
                        ...w.attempts,
                        {
                          date: date(),
                          topic: q.topic || cfg.topic,
                          ok: grade.score >= 70,
                          question: q.question,
                          grade,
                        },
                      ],
                    });
                  });
                }}
              >
                <input
                  name="response"
                  defaultValue={q.answerGiven}
                  placeholder="Your answer"
                  required
                />
                <button>Check answer</button>
              </form>
              {q.grade && <Box value={q.grade} />}
              <details>
                <summary>Reveal solution</summary>
                <Box value={[q.answer, q.explanation]} />
              </details>
            </details>
          ))}
        </section>
      ))}
    </>
  );
}
function Studio(props) {
  let { w, act, p, cfg, work, update, downloads, profile } = props;
  let [turns, T] = S([]),
    [q, Q] = S(null),
    [a, A] = S(""),
    [sec, V] = S(0),
    [paused, P] = S(false),
    [talk, H] = S(false);
  const [local, Local] = S(!props.auth || !props.status.ai);
  let mic = useRef();
  E(() => {
    if (!q || paused) return;
    let id = setInterval(() => V((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [paused, q]);
  E(
    () => () => {
      mic.current?.abort();
      window.speechSynthesis?.cancel();
    },
    [],
  );
  const lang = p.language === "Tamil" ? "ta-IN" : "en-IN";
  function submit(end) {
    work(async () => {
      const next = q && a.trim() ? [...turns, { ...q, answer: a }] : turns;
      if (!end && q && !a.trim()) throw Error("Type your answer first.");
      if (end || next.length >= Number(cfg.count)) {
        if (!next.length) throw Error("Answer one question first.");
        const report = local
          ? review(next)
          : await act("finish", { turns: next });
        update({
          interviews: [
            {
              date: date(),
              company: profile?.name || p.role,
              turns: next,
              report,
            },
            ...w.interviews,
          ].slice(0, 20),
        });
        Q(null);
        T([]);
        V(0);
        P(false);
      } else {
        const nextQ = local
          ? rehearsal(next, p, cfg, props.fit, profile)
          : await act("ask", { turns: next });
        if (next.some((t) => t.question === nextQ.question))
          throw Error("Repeated question. Retry.");
        Q(nextQ);
        T(next);
      }
      A("");
    });
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  return (
    <>
      {!q && (
        <section>
          <Config {...props} />
          <label>
            <input
              type="checkbox"
              checked={local}
              onChange={(e) => Local(e.target.checked)}
            />{" "}
            Self-practice • local prompts and answer structure review without AI
          </label>
        </section>
      )}
      <section className="room">
        <div className={"avatar " + (talk ? "talk" : "")}>
          <Sparkles />
        </div>
        <em>
          INTERVIEW STUDIO　•　{Math.floor(sec / 60)}:
          {String(sec % 60).padStart(2, "0")} / {cfg.duration} min
        </em>
        {q ? (
          <>
            <progress max={cfg.count} value={turns.length + 1} />
            <h3>{q.question}</h3>
            <small>{q.difficulty}</small>
            <Field label="Your answer" area v={a} set={A} disabled={paused} />
            <button onClick={() => P(!paused)}>
              {paused ? "Resume" : "Pause"}
            </button>
            {!paused && (
              <>
                {window.speechSynthesis && (
                  <button
                    onClick={() => {
                      let u = new SpeechSynthesisUtterance(q.question);
                      u.lang = lang;
                      u.onstart = () => H(true);
                      u.onend = u.onerror = () => H(false);
                      speechSynthesis.speak(u);
                    }}
                  >
                    Read aloud
                  </button>
                )}
                {SR && (
                  <button
                    onClick={() =>
                      work(async () => {
                        let r = (mic.current = new SR());
                        r.lang = lang;
                        r.onresult = (e) =>
                          A(a + " " + e.results[0][0].transcript);
                        r.onerror = () =>
                          props.N("Voice unavailable. Please type.");
                        r.start();
                      })
                    }
                  >
                    Use microphone
                  </button>
                )}
                <button className="primary" onClick={() => submit(false)}>
                  {turns.length + 1 >= Number(cfg.count)
                    ? "Submit & review"
                    : "Answer & continue"}
                </button>
                <button onClick={() => submit(true)}>Finish early</button>
              </>
            )}
          </>
        ) : (
          <button className="primary" onClick={() => submit(false)}>
            Start mock interview
          </button>
        )}
        <p>AI practice • Leave this page to discard an unfinished session.</p>
      </section>
      {w.interviews.map((r, i) => (
        <section key={i}>
          {r.report.mode ? (
            <em>{r.report.mode}</em>
          ) : (
            <Meter
              v={r.report.score}
              label="AI estimate • relevance, completeness and accuracy"
            />
          )}
          <h3>
            {r.company} · {r.date}
          </h3>
          <Box value={r.report} />
          {downloads("Interview", pretty(r))}
        </section>
      ))}
    </>
  );
}
function Arena({ w, update }) {
  let [topic, T] = S(topics[0]),
    [q, Q] = S(null),
    [a, A] = S(""),
    [t, V] = S(0),
    [start, B] = S(0),
    [done, D] = S(false);
  let rows = w.attempts.filter((x) => x.seconds != null),
    ok = rows.filter((x) => x.ok),
    level = rows.length >= 3 && rows.slice(-3).every((x) => x.ok) ? 3 : 1;
  E(() => {
    if (!q || done) return;
    let id = setInterval(() => V(Math.floor((Date.now() - start) / 1000)), 200);
    return () => clearInterval(id);
  }, [start, done]);
  function next(x = exercise(topic, level)) {
    Q(x);
    D(false);
    A("");
    V(0);
    B(Date.now());
  }
  return (
    <>
      <section>
        <div className="row">
          <Field
            label="Challenge"
            options={topics}
            v={topic}
            set={(v) => {
              T(v);
              Q(null);
            }}
          />
          <button className="primary" onClick={() => next()}>
            {q ? "Next question" : "Start challenge"}
          </button>
          {rows.some((x) => !x.ok) && (
            <button onClick={() => next(rows.findLast((x) => !x.ok).q)}>
              Retry last mistake
            </button>
          )}
        </div>
        {q && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (done || !a.trim()) return;
              D(true);
              update({
                attempts: [
                  ...w.attempts,
                  {
                    q,
                    topic: q.topic,
                    seconds: (Date.now() - start) / 1000,
                    date: date(),
                    ok: a.toLowerCase().trim() === q.answer,
                  },
                ],
              });
            }}
          >
            <em>
              {t}s • Level {level}
            </em>
            <h2>{q.question}</h2>
            <Field label="Answer" v={a} set={A} disabled={done} />
            {done ? (
              <h3>
                {rows.at(-1).ok ? "Correct!" : "Answer • " + q.answer}　
                {q.explanation}
              </h3>
            ) : (
              <button>Check answer</button>
            )}
          </form>
        )}
      </section>
      <section>
        <Meter
          label="Accuracy"
          v={rows.length ? Math.round((100 * ok.length) / rows.length) : null}
        />
        {rows.length} attempts • Best correct time{" "}
        {ok.length
          ? Math.min(...ok.map((x) => x.seconds)).toFixed(1) + "s"
          : "—"}
      </section>
    </>
  );
}
const Editor = React.lazy(() => import("./editor"));
function Coding({ w, update, work, act }) {
  let [lang, L] = S("java"),
    [topic, T] = S("Arrays"),
    [challenge, C] = S(null);
  const id = lang + topic;
  return (
    <>
      <section>
        <div className="row">
          <Field
            label="Language"
            options={["java", "javascript", "python", "cpp"]}
            v={lang}
            set={L}
          />
          <Field
            label="Topic"
            options={"Arrays|Strings|Searching|Sorting|Hashing|Two pointers|Sliding window|Stack|Queue|Linked lists|Trees|Graphs|Recursion|Backtracking|Dynamic programming".split(
              "|",
            )}
            v={topic}
            set={(v) => {
              T(v);
              C(null);
            }}
          />
          <button
            onClick={() =>
              work(async () => C(await act("coding", { topic, lang })))
            }
          >
            New AI challenge
          </button>
        </div>
        {challenge ? (
          <>
            <h3>{challenge.problem}</h3>
            <Box value={[challenge.examples, challenge.tests]} />
            <details>
              <summary>Hint and solution</summary>
              <Box
                value={[
                  challenge.hint,
                  challenge.solution,
                  challenge.complexity,
                ]}
              />
            </details>
          </>
        ) : (
          <>
            <h3>Warm-up • Find the first unique element</h3>
            <p>Return its index, or −1 if none. [4, 7, 4] → 1. [2, 2] → −1.</p>
            <details>
              <summary>Hint</summary>Count occurrences, then scan from the left.
              O(n) time and O(n) extra space with hashing.
            </details>
          </>
        )}
        <small>
          Practice editor • Run locally in your IDE. No server execution.
        </small>
        {file ? (
          <Field
            label="Code"
            area
            rows="12"
            v={w.code[id]}
            set={(v) => update({ code: { ...w.code, [id]: v } })}
          />
        ) : (
          <React.Suspense fallback="Loading editor…">
            <Editor
              lang={lang}
              value={w.code[id] || ""}
              set={(v) => update({ code: { ...w.code, [id]: v } })}
            />
          </React.Suspense>
        )}
      </section>
    </>
  );
}
function Writing({ w, work, act, downloads }) {
  let [kind, K] = S("Cover letter"),
    [tone, T] = S("Concise professional"),
    [draft, D] = S("");
  return (
    <section>
      <Field
        label="Document"
        v={kind}
        set={K}
        options={[
          "Cover letter",
          "Internship application email",
          "Self-introduction",
          "LinkedIn summary",
          "Project description",
          "HR answer",
          "Recruiter outreach",
          "Follow-up email",
        ]}
      />
      <Field label="Tone and length" v={tone} set={T} />
      <button
        onClick={() =>
          work(async () => D((await act("write", { kind, tone })).text))
        }
      >
        Draft with Gemini
      </button>
      <Field area rows="12" label="Editable draft" v={draft} set={D} />
      {downloads("Writing", draft)}
      <button onClick={() => work(() => navigator.clipboard.writeText(draft))}>
        Copy
      </button>
    </section>
  );
}
function Coach({ w, update, act, work, add }) {
  const [text, T] = S("");
  return (
    <section>
      {w.messages.map((m, i) => (
        <article key={i}>
          <em>{m.prompt}</em>
          <Box value={m.result.text || m.result} />
          {m.result.nextTask && (
            <button onClick={() => add(m.result.nextTask)}>
              Add to plan • {m.result.nextTask}
            </button>
          )}
        </article>
      ))}
      <Field
        label="Ask your coach or paste a public GitHub URL"
        v={text}
        set={T}
        area
      />
      <button
        className="primary"
        onClick={() =>
          work(async () => {
            if (!text.trim()) return;
            let result = await act(
              text.startsWith("https://github.com/") ? "portfolio" : "coach",
              {
                url: text,
                prompt: text,
                context: w.messages.slice(-5),
                plan: w.tasks.slice(0, 20),
              },
            );
            update({ messages: [...w.messages, { prompt: text, result }] });
            T("");
          })
        }
      >
        Ask coach
      </button>
    </section>
  );
}
function Jobs({ w, update }) {
  let [job, J] = S({}),
    [filter, F] = S("");
  let stages =
    "Interested|Preparing|Applied|Assessment|Interview|Offer|Rejected".split(
      "|",
    );
  const save = (a) => {
    if (!a.company || !a.role) return;
    update({
      jobs: a.id
        ? w.jobs.map((b) => (a.id === b.id ? a : b))
        : [
            ...w.jobs,
            { ...a, id: crypto.randomUUID(), stage: a.stage || stages[0] },
          ],
    });
    J({});
  };
  return (
    <>
      <section>
        <div className="grid">
          {[
            "company",
            "role",
            "url",
            "deadline",
            "applied",
            "skills",
            "notes",
            "version",
            "checklist",
          ].map((k) => (
            <Field
              label={k}
              key={k}
              type={["deadline", "applied"].includes(k) ? "date" : "text"}
              v={job[k]}
              set={(v) => J({ ...job, [k]: v })}
            />
          ))}
        </div>
        <button
          className="primary"
          disabled={!job.company || !job.role}
          onClick={() => save(job)}
        >
          Save application
        </button>
      </section>
      <Field label="Filter companies" v={filter} set={F} />
      <div className="board">
        {stages.map((stage) => (
          <section
            key={stage}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              let a = w.jobs.find(
                (x) => x.id === e.dataTransfer.getData("text/plain"),
              );
              if (a) save({ ...a, stage });
            }}
          >
            <em>{stage}</em>
            {w.jobs
              .filter(
                (a) =>
                  a.stage === stage &&
                  a.company.toLowerCase().includes(filter.toLowerCase()),
              )
              .map((a) => (
                <article
                  draggable
                  key={a.id}
                  onDragStart={(e) =>
                    e.dataTransfer.setData("text/plain", a.id)
                  }
                >
                  <h3>{a.company}</h3>
                  {a.role}
                  <p>{a.deadline}</p>
                  {link(a.url) && (
                    <a href={a.url} target="_blank" rel="noreferrer">
                      Listing ↗
                    </a>
                  )}
                  <Field
                    label="Stage"
                    options={stages}
                    v={stage}
                    set={(v) => save({ ...a, stage: v })}
                  />
                  <button onClick={() => J(a)}>Edit</button>
                  <button
                    onClick={() =>
                      update({ jobs: w.jobs.filter((x) => x !== a) })
                    }
                  >
                    Delete
                  </button>
                </article>
              ))}
          </section>
        ))}
      </div>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
