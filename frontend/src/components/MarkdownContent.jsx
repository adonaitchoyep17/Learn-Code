import { markdownToHtml } from "../utils/markdown.js";

export default function MarkdownContent({ source }) {
  const withoutTitle = (source || "").replace(/^#\s+[^\n]+\n*/, "");
  return (
    <div className="markdown" dangerouslySetInnerHTML={{ __html: markdownToHtml(withoutTitle) }} />
  );
}
