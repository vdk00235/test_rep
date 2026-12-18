import { contentHtml } from "./model";
import { lang, route, slug } from "../i18n";
export function SeoContent() {
  return <div dangerouslySetInnerHTML={{ __html: contentHtml(slug ? `${route}/${slug}` : route, lang) }} />;
}
