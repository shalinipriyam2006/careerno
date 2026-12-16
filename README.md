# CareerNova AI

A React and Express career workspace with MongoDB accounts, role matching, company research, worksheets, interview practice and a planning dashboard. Runs without a ChatGPT account. The original standalone research dispatcher is integrated in backend/agents.mjs. There is one UI and one API.

## Run in VS Code on Windows

Install Node.js 24 LTS and either MongoDB Community Server or an Atlas free cluster. Unzip the project, open the folder containing package.json and use a PowerShell terminal.

```powershell
Copy-Item .env.example .env
npm ci
npm test
npm run build
npm start
```

Open http://127.0.0.1:3030 and check http://127.0.0.1:3030/api/health. Run npm run build after editing client files. Restart the server after changing backend files or .env. On macOS or Linux use cp .env.example .env.

- Explore as guest works without MongoDB or API keys. Tab memory clears on reload. Try résumé keyword matching, the local roadmap, worksheets, timed arithmetic, self-practice interviews and the application board.
- Register after database is true. Keep the recovery key in a password manager. Password reset requires this key and rotates it. No email is sent. One active session per account. Wait for Saved before closing. Do not edit one account in multiple tabs.
- In Profile & privacy fill role, skills and minutes. Enable coaching consent only after removing sensitive information. Upload or paste résumé and job text in Résumé & job match. Review the exact keyword estimate and supply any missing required skills. Select the official domain under Company Intelligence Hub. Review source links before relying on any claim. Read the active role and job text when switching snapshots.
- AI review and tailoring, Gemini interviews and company-specific generation require a configured server. Local self-practice uses word and length cues, not an AI correctness score. A local maths worksheet is independent of company research. Select Include answer key before exporting answers. Use DOCX for multilingual text.
- After an interview, generate a new worksheet or regenerate the plan to incorporate recent activity. Review AI suggestions before accepting. No job applications, email or other outreach is sent.

## Credentials and free usage

Use a dedicated unbilled [Gemini API](https://aistudio.google.com/apikey) project, a [Tavily](https://app.tavily.com/) account without paid overages and a [MongoDB Atlas](https://cloud.mongodb.com/) free cluster. The local URI in .env.example expects a running local mongod. For Atlas create a database user restricted to readWrite on careernova, allow only the backend's outbound networks and your own development address, and paste the driver URI with the careernova database path into MONGODB_URI. Percent-encode password characters. Do not share .env or prefix credentials with VITE_.

Set GEMINI_API_KEY and TAVILY_API_KEY in .env locally and as backend secrets in the host dashboard. Set REGISTRATION_CODE to a long random value before exposing the service. Use it privately at registration. A blank code allows open registration. Do not put credentials in a GitHub issue, README, client or chat.

- [Tavily](https://docs.tavily.com/documentation/api-credits) lists 1,000 free credits per month. A basic discovery costs one, an uncached profile up to five more. The default shared cap is 900 basic requests per UTC calendar month. Repeated lookups within one hour can reuse server memory. Refresh bypasses that cache.
- [Gemini](https://ai.google.dev/gemini-api/docs/pricing) availability and free model limits vary by project and region. The app defaults to 15 calls daily across accounts, including one per interview question and final report, one per roadmap week, and one per profile extraction. These are conservative app limits, not provider guarantees. Failed attempts may count. Use zero to disable a provider. The free service may process submitted material for improvement. Do not send confidential data.
- [Atlas free cluster limits](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/) include 0.5 GB storage. Watch usage and avoid storing large histories. [Render free](https://render.com/docs/free) can sleep after 15 idle minutes. The first request may need a retry. [Vercel Hobby](https://vercel.com/docs/plans/hobby) and all provider terms apply. Avoid paid upgrades. No subscription purchase is required by this code.

## GitHub and hosting

Create an empty private GitHub repository in your account. In the unzipped folder run the following with your actual repository URL. Inspect git status before committing. Only .env.example should appear among environment files.

```sh
git init -b main
git add .
git status
git commit -m "Integrate CareerNova career workspace and company research"
git remote add origin https://github.com/YOUR_USERNAME/CareerNova.git
git push -u origin main
```

1. Use Render Blueprints with render.yaml from this repo. Confirm the free plan, enter backend secrets, retrieve the generated registration code privately, and allow the service's outbound ranges in Atlas. The service also serves the built client for a single-host setup. Check /api/health for database, ai and search flags. Key flags indicate presence only.
2. For a Vercel frontend backed by Render, run node connect-render.mjs https://YOUR-SERVICE.onrender.com before importing on Vercel. This script checks database health and writes a same-origin /api rewrite. Commit and push vercel.json. Import into Vercel as Vite, build with npm run build and output dist. Keep all secrets on Render. Use a protected preview and inspect access controls before making the website available. No wildcard CORS is needed.
3. Alternative without Render: the original vercel.json routes /api to api/index.mjs. Set backend secrets on Vercel instead, check Atlas networking and function limits. This alternative and the Render proxy have not been tested on hosted infrastructure.
4. Test the deployed /api/health, an isolated registration, a known company search, live generation and downloads. If the health flags stay false, check the host environment, restart and inspect provider dashboards. A guest page alone does not prove that the API works.

## Architecture and API

- src/main.jsx supplies the sidebar, candidate state and feature views. src/logic.js implements local matching, 24 practice categories and offline rehearsal. src/editor.jsx loads Monaco. User code is never run. React escapes content. The public service worker caches shell assets only.
- backend/app.mjs implements same-origin Express routes, Helmet, rate limiting, expiring opaque HTTP-only sessions, bcrypt and in-memory document processing. Files are limited to 3 MB. PDF extraction reads up to 12 pages. Text is capped at 40,000 characters. No OCR. PDF uses a Latin font by default. PDF_FONT may specify a licensed local font.
- backend/db.mjs embeds per-account state inside the User document. Research, résumé versions, applications, matches, tasks, interviews with feedback, exercises, messages, settings and profile use one ownership boundary. Revision checks reject stale writes. The JSON body cap is 2 MB. Avoid lengthy histories. This personal-scale model needs pagination and separate collections for high-volume workloads.
- backend/supervisor.mjs coordinates review, tailoring, learning, GitHub metadata, writing and coaching with the company dispatcher. backend/agents.mjs handles search, source matching, recruitment, skill matching, individual preparation sessions, interviews and news. Data is untrusted. No model output is executed. Search evidence uses normalized excerpt matching and confirmed domains, not full-page verification. Snippet matching can miss facts, stale listings or manipulated text. Check original URLs. The model can make mistakes.
- GET /api/health. POST /api/auth/register, login, reset or logout. Include email and password and optional invite, or recovery on reset. All mutations require X-CareerNova set to 1. Use the returned session cookie. GET /api/state reads, PUT sends state and revision, DELETE erases the account. POST /api/extract accepts a multipart file. POST /api/export/pdf or docx accepts a text field. POST /api/agent/ACTION accepts JSON with the active candidate and company context, settings and consent for AI. Actions include discover, profile, match, analyze, tailor, rounds, sheet, plan, ask, grade, finish, learn, coding, write, coach and portfolio.
- Backups: use MongoDB Database Tools mongodump with a restricted backup account and encrypted archive storage. Restore to a fresh database with mongorestore using namespace remapping. Revoke sessions before cutover, verify user counts and state revisions, switch MONGODB_URI and keep a rollback backup. Never commit archives. For future schema changes use a versioned migration on a copy first.

## Verification and remaining scope

npm test runs deterministic tests and agent fixtures. tests/live.py needs Python requests, pdftotext and a running disposable local app. tests/browser.py uses Python Playwright and Chromium. tests/provider-flow.js requires MONGODB_URI=mongodb://127.0.0.1:27017/careernova_test and mocks only external providers. Run these tests with no registration code in a disposable database. See TESTING.md.

This is an integrated development build. Hosted deployment, live provider output, voice support and Atlas access still need verification. The diagram and skill paths are CSS/SVG, not a full 3D environment. The résumé studio offers plain-text editing, reordering and two preview styles with a simple export layout. Automatic one-page layout, detailed visual diffs, fully assessed skill unlocking, full Tamil localization, advanced analytics, automatic replanning, a complete course curriculum and full repository code review are incomplete. GitHub review uses public metadata and paths only. AI coaching depends on source quality and should not determine eligibility. Before opening registration widely, add email verification, harden file processing with isolated workers, independently audit access controls and monitor provider use.

## Portfolio description

Built a React, Express and MongoDB career workspace combining résumé keyword matching, source-linked company research integrations, interview practice, learning plans and PDF/DOCX worksheets. Tested authentication, account isolation, document round trips and responsive user journeys with MongoDB and Chromium.
