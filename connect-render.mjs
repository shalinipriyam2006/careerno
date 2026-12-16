import { writeFile } from "node:fs/promises";
let u = new URL(process.argv[2]);
if (!/^https:\/\/[a-z0-9-]+\.onrender\.com\/?$/.test(u.href))
  throw Error("Expected a Render origin");
const health = await fetch(u.origin + "/api/health");
if (!(await health.json()).database)
  throw Error("Connect Atlas before enabling the proxy");
await writeFile(
  "vercel.json",
  JSON.stringify(
    {
      rewrites: [
        { source: "/api/:path*", destination: u.origin + "/api/:path*" },
      ],
    },
    null,
    2,
  ),
);
console.log("Vercel proxy configured. Commit vercel.json and redeploy.");
