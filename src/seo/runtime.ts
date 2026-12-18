import { graph, href, origin, pages, seoLanguages, type SeoLanguage } from "./model";
import { lang, labels, route, slug } from "../i18n";

export function applySeo() {
  document.querySelectorAll("[data-seo]").forEach(el => el.remove());
  const key = slug ? `${route}/${slug}` : route;
  const p = pages[key]?.[lang as SeoLanguage];
  const indexable = !!p && !location.search && seoLanguages.includes(lang as SeoLanguage) && !document.querySelector('meta[name="rshq-indexing"][content="disabled"]');
  const meta = (name: string, content: string, property = false) => {
    const el = document.createElement("meta");
    el.setAttribute(property ? "property" : "name", name);
    el.content = content; el.dataset.seo = ""; document.head.append(el);
  };
  const link = (rel: string, url: string, language?: string) => {
    const el = document.createElement("link"); el.rel = rel; el.href = url;
    if (language) el.hreflang = language;
    el.dataset.seo = ""; document.head.append(el);
  };
  document.title = p?.title || `${labels[route] || "404"} · RSHQ`;
  meta("robots", indexable ? "index, follow, max-image-preview:large" : "noindex, follow");
  // No private route, query, referral, token, service ID or customer data enters SEO.
  if (!indexable) return;
  const url = origin + href(key, lang), image = `${origin}/og-${lang}.png`;
  meta("description", p.description);
  link("canonical", url);
  for (const l of seoLanguages) link("alternate", origin + href(key, l), l);
  link("alternate", origin + href(key, "ar"), "x-default");
  for (const [key, value] of Object.entries({ title: p.title, description: p.description, type: "website", url, image, "image:width": "1200", "image:height": "630", "image:alt": "RSHQ", site_name: "RSHQ", locale: { ar: "ar_TD", fr: "fr_TD", en: "en_US" }[lang] || lang })) meta("og:" + key, value, true);
  for (const l of seoLanguages.filter(l => l !== lang)) meta("og:locale:alternate", { ar: "ar_TD", fr: "fr_TD", en: "en_US" }[l], true);
  for (const [key, value] of Object.entries({ card: "summary_large_image", title: p.title, description: p.description, image, "image:alt": "RSHQ" })) meta("twitter:" + key, value);
  const script = document.createElement("script"); script.type = "application/ld+json";
  script.dataset.seo = ""; script.textContent = JSON.stringify(graph(key, lang as SeoLanguage)).replace(/</g, "\\u003c"); document.head.append(script);
}

export function localizePublicLinks() {
  // Observe links, including asynchronously loaded blog content, without touching
  // auth redirects, form actions, referral links or external URLs.
  const localize = () => document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]').forEach(a => {
    const u = new URL(a.href);
    if (u.origin !== location.origin) return;
    const key = u.pathname.slice(1).split("/")[0];
    if (pages[key]) a.setAttribute("href", `/${lang}${u.pathname}${u.search}${u.hash}`);
  });
  localize();
  const observer = new MutationObserver(localize);
  observer.observe(document.body, { childList: true, subtree: true });
  return () => observer.disconnect();
}
