import { readFile } from "node:fs/promises";
import path from "node:path";

export function vercelCsp(vercel) {
  return (
    vercel.headers
      ?.flatMap((entry) => entry.headers || [])
      .find((header) => header.key === "Content-Security-Policy")?.value || ""
  );
}

export function netlifyCsp(toml) {
  const match = String(toml || "").match(/Content-Security-Policy\s*=\s*"([^"]+)"/);
  return match?.[1] || "";
}

export async function readHostCsps(root) {
  const vercel = JSON.parse(await readFile(path.join(root, "vercel.json"), "utf8"));
  const netlify = await readFile(path.join(root, "netlify.toml"), "utf8");
  const fromVercel = vercelCsp(vercel);
  const fromNetlify = netlifyCsp(netlify);
  if (!fromVercel) {
    throw new Error("Content-Security-Policy absente de frontend-academie/vercel.json.");
  }
  if (!fromNetlify) {
    throw new Error("Content-Security-Policy absente de frontend-academie/netlify.toml.");
  }
  if (fromVercel !== fromNetlify) {
    throw new Error("Les CSP de vercel.json et netlify.toml doivent être identiques.");
  }
  if (!fromNetlify.includes("connect-src 'self'") || fromNetlify.includes("connect-src 'self' http")) {
    throw new Error("La CSP Netlify doit garder connect-src 'self'.");
  }
  return [fromVercel, fromNetlify];
}
