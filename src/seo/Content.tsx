import { contentHtml, pages, type SeoLanguage } from "./model";
import { lang, route, slug } from "../i18n";
export function SeoContent({ pageKey }: { pageKey?: string }) {
  const key = pageKey || (slug ? `${route}/${slug}` : route);
  const contentLanguage = pages[key]?.[lang as SeoLanguage] ? lang : "en";
  return <div lang={contentLanguage} dir={contentLanguage === "ar" ? "rtl" : "ltr"} dangerouslySetInnerHTML={{ __html: contentHtml(key, contentLanguage) }} />;
}
