import { useEffect } from "react";
import { useSeoBag } from "../seo/SeoContext.jsx";
import { absoluteUrl, pageTitle, SITE_NAME } from "../seo/site.js";

function upsertMeta(selector, attributes) {
  let node = document.head.querySelector(selector);
  if (!node) {
    node = document.createElement("meta");
    document.head.appendChild(node);
  }
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
}

function upsertLink(rel, href) {
  let node = document.head.querySelector(`link[rel="${rel}"]`);
  if (!node) {
    node = document.createElement("link");
    node.setAttribute("rel", rel);
    document.head.appendChild(node);
  }
  node.setAttribute("href", href);
}

function upsertJsonLd(items) {
  document.head.querySelectorAll("script[data-academie-jsonld]").forEach((node) => node.remove());
  items.forEach((item, index) => {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.dataset.academieJsonld = String(index);
    script.textContent = JSON.stringify(item);
    document.head.appendChild(script);
  });
}

export function applySeo(seo) {
  if (!seo || typeof document === "undefined") return;
  const title = pageTitle(seo.title);
  const description = seo.description;
  const url = absoluteUrl(seo.path || "/");
  const image = absoluteUrl(seo.image || "/og-image.png");

  document.title = title;
  upsertMeta('meta[name="description"]', { name: "description", content: description });
  upsertMeta('meta[name="robots"]', {
    name: "robots",
    content: seo.noindex ? "noindex, nofollow" : "index, follow",
  });
  upsertLink("canonical", url);
  upsertMeta('meta[property="og:title"]', { property: "og:title", content: title });
  upsertMeta('meta[property="og:description"]', { property: "og:description", content: description });
  upsertMeta('meta[property="og:type"]', { property: "og:type", content: seo.type || "website" });
  upsertMeta('meta[property="og:url"]', { property: "og:url", content: url });
  upsertMeta('meta[property="og:image"]', { property: "og:image", content: image });
  upsertMeta('meta[property="og:locale"]', { property: "og:locale", content: "fr_FR" });
  upsertMeta('meta[property="og:site_name"]', { property: "og:site_name", content: SITE_NAME });
  upsertMeta('meta[name="twitter:card"]', { name: "twitter:card", content: "summary_large_image" });
  upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: title });
  upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: description });
  upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: image });
  upsertJsonLd(seo.jsonLd || []);
  document.head.querySelectorAll('link[rel="preload"][data-academie-fond]').forEach((node) => node.remove());
  if (seo.preload) {
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.href = seo.preload;
    link.dataset.academieFond = "1";
    document.head.appendChild(link);
  }
}

export default function Seo(props) {
  const bag = useSeoBag();
  const seo = {
    title: props.title,
    description: props.description,
    path: props.path,
    image: props.image,
    type: props.type,
    noindex: props.noindex,
    jsonLd: props.jsonLd,
    preload: props.preload,
  };

  if (bag) bag.current = seo;

  useEffect(() => {
    applySeo(seo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seo.title, seo.description, seo.path, seo.noindex, seo.preload, JSON.stringify(seo.jsonLd || [])]);

  return null;
}
