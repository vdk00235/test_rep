import { contentHtml } from "./model";
import { lang, route, slug } from "../i18n";
export function SeoContent({ pageKey }: { pageKey?: string }) {
  return <div dangerouslySetInnerHTML={{ __html: contentHtml(pageKey || (slug ? `${route}/${slug}` : route), lang) }} />;
}
