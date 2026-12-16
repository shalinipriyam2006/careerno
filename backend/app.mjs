import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import multer from "multer";
import { z } from "zod";
import { User, db } from "./db.mjs";
import { dispatch } from "./supervisor.mjs";
import PDF from "pdfkit";
import { Document, Packer, Paragraph } from "docx";
const app = express(),
  env = process.env;
export default app;
const token = () => crypto.randomBytes(32).toString("hex"),
  hash = (s) => crypto.createHash("sha256").update(s).digest("hex");
const fail = (r, error, status = 400) => r.status(status).json({ error });
if (env.RENDER || env.VERCEL) app.set("trust proxy", 1);
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "worker-src": ["'self'", "blob:"],
        "img-src": ["'self'", "data:", "https:"],
        "upgrade-insecure-requests": env.NODE_ENV === "production" ? [] : null,
      },
    },
  }),
);
app.use(
  "/api",
  cookieParser(),
  express.json({ limit: "2mb" }),
  rateLimit({ windowMs: 60000, limit: 160 }),
  (q, r, next) => {
    r.set("Cache-Control", "no-store");
    if (q.method !== "GET" && q.get("X-CareerNova") !== "1")
      return fail(r, "Request denied", 403);
    next();
  },
);
app.get("/api/health", async (q, r) => {
  let database = false;
  try {
    await db();
    await User.db.db.command({ ping: 1 });
    database = true;
  } catch {}
  r.json({
    database,
    ai: !!env.GEMINI_API_KEY,
    search: !!env.TAVILY_API_KEY,
    invite: !!env.REGISTRATION_CODE,
  });
});
app.post(
  "/api/auth/:action",
  rateLimit({ limit: 12, windowMs: 60000 }),
  async (q, r) => {
    const a = q.params.action;
    if (a === "logout") {
      if (q.cookies.cn) {
        await db();
        await User.updateOne(
          { session: hash(q.cookies.cn) },
          { $unset: { session: 1 } },
        );
      }
      return r.clearCookie("cn").json({});
    }
    const { email, password, recovery } = z
      .object({
        email: z.string().email().toLowerCase(),
        password: z
          .string()
          .min(10)
          .refine((x) => Buffer.byteLength(x) <= 72),
        recovery: z.string().optional(),
      })
      .parse(q.body);
    await db();
    let u = await User.findOne({ email }),
      key;
    if (
      a === "register" &&
      env.REGISTRATION_CODE &&
      q.body.invite !== env.REGISTRATION_CODE
    )
      return fail(r, "Invalid registration code.", 403);
    if (a === "register" && !u) {
      key = token();
      u = new User({
        email,
        password: await bcrypt.hash(password, 12),
        recovery: hash(key),
      });
    } else if (
      a === "reset" &&
      u &&
      recovery &&
      hash(recovery) === u.recovery
    ) {
      key = token();
      u.recovery = hash(key);
      u.password = await bcrypt.hash(password, 12);
    } else if (
      a !== "login" ||
      !u ||
      !(await bcrypt.compare(password, u.password))
    )
      return fail(r, "Check credentials or choose another email.", 401);
    const session = token();
    u.session = hash(session);
    u.expires = new Date(Date.now() + 86400000);
    await u.save();
    r.cookie("cn", session, {
      httpOnly: true,
      sameSite: "lax",
      secure: env.NODE_ENV === "production" || !!env.VERCEL,
      maxAge: 86400000,
    }).json({ state: u.state, revision: u.revision, key });
  },
);
app.use("/api", async (q, r, next) => {
  if (!q.cookies.cn && q.path === "/state" && q.method === "GET")
    return fail(r, "Sign in to access this workspace.", 401);
  if (!q.cookies.cn) return fail(r, "Sign in to use this feature.", 401);
  await db();
  q.owner = { session: hash(q.cookies.cn), expires: { $gt: new Date() } };
  q.user = await User.findOne(q.owner).select("state revision").lean();
  if (!q.user) return fail(r, "Sign in again.", 401);
  next();
});
app.get("/api/state", (q, r) => r.json(q.user));
app.put("/api/state", async (q, r) => {
  const { state, revision } = z
    .object({
      state: z.record(z.string(), z.unknown()),
      revision: z.number().int(),
    })
    .parse(q.body);
  if (
    /"(?:__proto__|constructor|prototype|\$[^"]*)"\s*:/.test(
      JSON.stringify(state),
    )
  )
    return fail(r, "Invalid key");
  const out = await User.updateOne(
    { ...q.owner, revision },
    { $set: { state }, $inc: { revision: 1 } },
    { runValidators: true },
  );
  if (!out.modifiedCount)
    return fail(r, "Workspace changed. Reload before saving.", 409);
  r.json({ revision: revision + 1 });
});
app.delete("/api/state", async (q, r) => {
  await User.deleteOne(q.owner);
  r.clearCookie("cn").json({});
});
app.post(
  "/api/extract",
  multer({ limits: { fileSize: 3 * 1024 * 1024, files: 1 } }).single("file"),
  async (q, r) => {
    let { buffer, originalname } = q.file,
      text;
    if (
      /\.pdf$/i.test(originalname) &&
      buffer.toString("ascii", 0, 5) === "%PDF-"
    ) {
      const { PDFParse } = await import("pdf-parse"),
        parser = new PDFParse({ data: buffer });
      try {
        text = (await parser.getText({ first: 12 })).text;
      } finally {
        await parser.destroy();
      }
    } else if (
      /\.docx$/i.test(originalname) &&
      buffer.toString("ascii", 0, 2) === "PK"
    ) {
      const { default: Zip } = await import("jszip"),
        zip = await Zip.loadAsync(buffer);
      if (
        !zip.file("word/document.xml") ||
        Object.values(zip.files).reduce(
          (s, f) => s + (f._data?.uncompressedSize || 0),
          0,
        ) > 15000000
      )
        return fail(r, "Invalid or oversized document");
      text = (await (await import("mammoth")).extractRawText({ buffer })).value;
    }
    if (!text?.trim()) return fail(r, "Upload a text PDF or DOCX up to 3 MB.");
    r.json({ text: text.slice(0, 40000) });
  },
);
app.post("/api/export/:type", async (q, r) => {
  const lines = z.string().max(100000).parse(q.body.text).split("\n");
  if (q.params.type === "docx")
    return r
      .attachment("CareerNova.docx")
      .send(
        await Packer.toBuffer(
          new Document({
            sections: [{ children: lines.map((t) => new Paragraph(t)) }],
          }),
        ),
      );
  const pdf = new PDF({ margin: 42 });
  r.attachment("CareerNova.pdf");
  pdf.pipe(r);
  pdf.font(
    env.PDF_FONT ||
      "node_modules/@fontsource/noto-sans/files/noto-sans-latin-400-normal.woff",
  );
  lines.forEach((t, i) =>
    pdf
      .fontSize(i ? 10 : 17)
      .fillColor(i ? "#172239" : "#4f46bb")
      .text(t, { lineGap: 2 }),
  );
  pdf.end();
});
app.post(
  "/api/agent/:action",
  rateLimit({ limit: 18, windowMs: 60000 }),
  async (q, r) => {
    let a = q.params.action;
    if (["discover", "profile"].includes(a) && !env.TAVILY_API_KEY)
      return fail(
        r,
        "Live research unavailable. Configure Tavily on the server.",
        503,
      );
    if (a !== "discover" && !env.GEMINI_API_KEY)
      return fail(r, "Gemini unavailable. Configure the server key.", 503);
    try {
      r.json(await dispatch(a, q.body));
    } catch {
      return fail(
        r,
        "No supported result. Check evidence, required fields or provider quota.",
        503,
      );
    }
  },
);
app.use((e, q, r, next) => {
  if (!r.headersSent)
    fail(
      r,
      e.name === "MongooseServerSelectionError" || !env.MONGODB_URI
        ? "Database unavailable. Check MongoDB settings."
        : "Check inputs, file size and server configuration.",
    );
});
app.use(express.static("dist"));
