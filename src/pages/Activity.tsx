import { useState } from "react";
import { useData, useAction } from "../hooks/data";
import { t, route, params, labels, search } from "../i18n";
import { api } from "../api/client";
import { State, Feedback, date, Pager } from "../components/ui";
import { ArrowUpRight } from "lucide-react";
type Channel = {
  id: string;
  url: string;
  icon: { title: string; path: string; hex: string };
};
function SupportLinks() {
  const q = useData<Channel[]>("/support/channels");
  if (!q.data?.length) return q.error || q.isPending ? <State q={q} /> : null;
  return (
    <section className="card stack">
      <strong>
        {t(
          "تواصل معنا",
          "Contact us",
          "Nous contacter",
          "پەیوەندیمان پێوە بکە",
        )}
      </strong>
      <div className="help-links">
        {q.data.map(({ id, icon, url }) => {
          const [r, g, b] = icon.hex.match(/../g)!.map((v) => parseInt(v, 16));
          return (
            <a key={id} href={url} target="_blank" rel="noopener noreferrer">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                style={{ background: "#" + icon.hex }}
              >
                <path
                  fill={
                    0.299 * r + 0.587 * g + 0.114 * b > 175 ? "black" : "white"
                  }
                  d={icon.path}
                />
              </svg>
              <span>
                <bdi>{icon.title}</bdi>
                <small dir="ltr">{new URL(url).host}</small>
              </span>
              <ArrowUpRight />
            </a>
          );
        })}
      </div>
    </section>
  );
}
export function Activity() {
  const support = route === "support",
    notes = route === "notifications",
    [page, set] = useState(1),
    [id, choose] = useState(""),
    [term, type] = useState(""),
    a = useAction();
  const q = useData(
      support
        ? "/support/tickets?page=" + page + "&page_size=25"
        : notes
          ? "/notifications?page=" + page + "&page_size=25"
          : "/service-updates",
    ),
    ticket = useData(id ? "/support/tickets/" + id : "");
  return (
    <div className="stack">
      {support && <SupportLinks />}
      {support && (
        <form
          className="card stack"
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget,
              b = Object.fromEntries(new FormData(f));
            if (!b.order_id) delete b.order_id;
            a.run(async () => {
              const x = await api("/support/tickets", b);
              choose(x.id);
              f.reset();
              set(1);
            });
          }}
        >
          <label>
            {t("الموضوع", "Subject", "Objet")}
            <input name="subject" required />
          </label>
          <label>
            {t(
              "رقم الطلب (اختياري)",
              "Order ID (optional)",
              "Commande (facultatif)",
            )}
            <input name="order_id" defaultValue={params.get("order") || ""} />
          </label>
          <label>
            {t("رسالتك", "Message", "Message")}
            <textarea name="body" required />
          </label>
          <button className="primary" disabled={a.busy}>
            {t("فتح تذكرة", "Open ticket", "Créer un ticket")}
          </button>
        </form>
      )}
      {notes && (
        <button
          disabled={a.busy}
          onClick={() => a.run(() => api("/notifications/read-all", {}))}
        >
          {t("تحديد الكل كمقروء", "Mark all read", "Tout marquer comme lu")}
        </button>
      )}
      <Feedback a={a} />
      <State q={q} />
      {!support && !notes && (
        <input
          aria-label={search}
          placeholder={search}
          value={term}
          onChange={(e) => type(e.target.value)}
        />
      )}
      {q.data?.items
        .filter((x: any) =>
          JSON.stringify(x).toLowerCase().includes(term.toLowerCase()),
        )
        .map((x: any) => (
          <article key={x.id} className="card stack">
            <small>
              {date(x.created_at || x.occurred_at)} ·{" "}
              {x.status || x.event_type || x.notification_type}
            </small>
            <h3>{x.title || x.subject || x.service_name}</h3>
            <p dir="auto">{x.body || x.description}</p>
            {x.notification_type === "deposit_rejected" && (
              <a href="/addfunds">{labels.addfunds}</a>
            )}
            {support ? (
              <>
                <button onClick={() => choose(id === x.id ? "" : x.id)}>
                  {labels.support} · {x.id}
                </button>
                {id === x.id && (
                  <>
                    <State q={ticket} />
                    {ticket.data?.messages.map((m: any) => (
                      <div className="spec" key={m.id}>
                        <small>
                          {m.author_type} · {date(m.created_at)}
                        </small>
                        <p>{m.body}</p>
                      </div>
                    ))}
                  </>
                )}
              </>
            ) : notes ? (
              !x.read_at && (
                <button
                  disabled={a.busy}
                  onClick={() =>
                    a.run(() => api("/notifications/" + x.id + "/read", {}))
                  }
                >
                  {t("تمت القراءة", "Mark read", "Marquer comme lu")}
                </button>
              )
            ) : (
              <a href={"/services/" + x.service_id}>
                {x.platform_name} · {x.category_name}{" "}
                {x.new_price && (
                  <b dir="ltr">
                    {x.previous_price} → {x.new_price} {x.currency}
                  </b>
                )}
              </a>
            )}
          </article>
        ))}
      {(notes || support) && (
        <Pager page={page} set={set} total={q.data?.total} />
      )}
    </div>
  );
}
