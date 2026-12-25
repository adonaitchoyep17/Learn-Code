import { createHash } from "node:crypto";

const EXECUTABLE_TYPES = new Set([
  "",
  "text/javascript",
  "application/javascript",
  "module",
  "text/ecmascript",
  "application/ecmascript",
]);

/**
 * @param {string} html
 * @returns {{ attrs: string, body: string }[]}
 */
export function listScriptTags(html) {
  const tags = [];
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = re.exec(html))) {
    tags.push({ attrs: match[1] || "", body: match[2] || "" });
  }
  return tags;
}

function attrValue(attrs, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const match = attrs.match(re);
  if (!match) return null;
  return match[1] ?? match[2] ?? match[3] ?? "";
}

export function isExecutableInlineScript(attrs, body) {
  if (attrValue(attrs, "src") != null) return false;
  const type = (attrValue(attrs, "type") || "").trim().toLowerCase();
  if (!EXECUTABLE_TYPES.has(type)) return false;
  return body.length > 0;
}

export function sha256CspHash(body) {
  return `sha256-${createHash("sha256").update(body, "utf8").digest("base64")}`;
}

export function scriptSrcDirective(csp) {
  const part = String(csp || "")
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith("script-src ") || item === "script-src");
  return part || "";
}

/**
 * Vérifie que chaque script inline exécutable est autorisé par la CSP.
 * @param {string} html
 * @param {string} csp
 * @param {string} [label]
 */
export function assertInlineScriptsAllowed(html, csp, label = "HTML") {
  const directive = scriptSrcDirective(csp);
  if (!directive) {
    throw new Error(`${label} : directive script-src absente de la CSP.`);
  }
  if (directive.includes("'unsafe-inline'")) {
    throw new Error(`${label} : 'unsafe-inline' est interdit pour les scripts.`);
  }

  const executable = listScriptTags(html).filter((tag) =>
    isExecutableInlineScript(tag.attrs, tag.body),
  );
  if (!executable.length) {
    throw new Error(`${label} : aucun script inline exécutable (thème) trouvé.`);
  }

  for (const tag of executable) {
    const hash = sha256CspHash(tag.body);
    if (!directive.includes(`'${hash}'`)) {
      throw new Error(
        `${label} : script inline non autorisé par la CSP (${hash}).`,
      );
    }
  }

  return executable.map((tag) => sha256CspHash(tag.body));
}
