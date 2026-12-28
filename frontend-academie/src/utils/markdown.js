import katex from "katex";

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderMath(tex, displayMode) {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      output: "html",
      strict: "ignore",
    });
  } catch {
    return `<code>${escapeHtml(tex)}</code>`;
  }
}

function extractMath(source) {
  const slots = [];
  const stash = (tex, displayMode) => {
    const token = `@@MATH${slots.length}@@`;
    slots.push(renderMath(tex, displayMode));
    return token;
  };
  let text = source.replace(/\$\$([\s\S]+?)\$\$/g, (_match, tex) => stash(tex.trim(), true));
  text = text.replace(/\$([^$\n]+?)\$/g, (_match, tex) => stash(tex.trim(), false));
  return { text, slots };
}

function restoreMath(html, slots) {
  return html.replace(/@@MATH(\d+)@@/g, (_match, index) => slots[Number(index)] || "");
}

function inline(text) {
  let html = escapeHtml(text);
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  html = html.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, label, href) => {
    const safe =
      href.startsWith("https://") || (href.startsWith("/") && !href.startsWith("//") && !href.includes("\\"));
    if (!safe) return label;
    const extra = href.startsWith("https://") ? ' rel="noopener noreferrer"' : "";
    return `<a href="${href}"${extra}>${label}</a>`;
  });
  return html;
}

/**
 * Convertit un sous-ensemble Markdown sûr en HTML.
 * Le HTML brut éventuellement présent dans la source est échappé.
 */
export function markdownToHtml(source) {
  if (!source) return "";

  const extracted = extractMath(source.replaceAll("\r\n", "\n"));
  const lines = extracted.text.split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === "") {
      i += 1;
      continue;
    }

    if (line.startsWith("```")) {
      const lang = escapeHtml(line.slice(3).trim());
      const code = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith("```")) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1;
      const classAttr = lang ? ` class="language-${lang}"` : "";
      blocks.push(`<pre><code${classAttr}>${escapeHtml(code.join("\n"))}</code></pre>`);
      continue;
    }

    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      blocks.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      i += 1;
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quote = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quote.push(lines[i].replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push(`<blockquote><p>${inline(quote.join(" "))}</p></blockquote>`);
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(`<li>${inline(lines[i].replace(/^[-*]\s+/, ""))}</li>`);
        i += 1;
      }
      blocks.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${inline(lines[i].replace(/^\d+\.\s+/, ""))}</li>`);
        i += 1;
      }
      blocks.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].startsWith("```") &&
      !/^(#{1,3})\s+/.test(lines[i]) &&
      !/^>\s?/.test(lines[i]) &&
      !/^[-*]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i])
    ) {
      para.push(lines[i]);
      i += 1;
    }
    blocks.push(`<p>${inline(para.join(" "))}</p>`);
  }

  return restoreMath(blocks.join(""), extracted.slots);
}
