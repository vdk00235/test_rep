import { useData } from "../hooks/data";
import { slug, labels, t } from "../i18n";
import { State, CopyText } from "../components/ui";
import { Guide } from "../features/Guide";
import { Checkout } from "../features/Checkout";
export function ServicePage({ user }: { user: unknown }) {
  const owned = useData("/private-services");
  const manual = owned.data?.items.find((x: { id: string }) => x.id === slug);
  const info = useData(
    owned.isFetched && !manual ? "/services/" + encodeURIComponent(slug) : "",
  );
  const service = manual || info.data;
  return (
    <div className="split">
      <section className="card stack">
        <a href="/services">{labels.services}</a>
        {!owned.isFetched && <State q={owned} />}
        <State q={info} />
        {service && (
          <>
            <small>
              {service.platform_name} / {service.category_name}
            </small>
            <Checkout s={service} user={user} />
          </>
        )}
      </section>
      <div className="stack">
        <section className="card stack dots">
          <h2>{t("تفاصيل الخدمة", "Service details", "Détails du service")}</h2>
          <CopyText value={slug} />
          {service && (
            <dl>
              <div>
                <dt>{t("أدنى كمية", "Minimum", "Minimum")}</dt>
                <dd>{service.min_quantity}</dd>
              </div>
              <div>
                <dt>{t("أقصى كمية", "Maximum", "Maximum")}</dt>
                <dd>{service.max_quantity}</dd>
              </div>
            </dl>
          )}
        </section>
        <Guide />
      </div>
    </div>
  );
}
