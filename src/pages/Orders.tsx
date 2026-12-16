import { useState } from "react";
import { api } from "../api/client";
import { useAction, useData } from "../hooks/data";
import { t, params, labels, slug, search, confirmText } from "../i18n";
import {
  Feedback,
  Pager,
  State,
  money,
  date,
  Fields,
  CopyText,
} from "../components/ui";
export function Orders() {
  const priv = params.has("private"),
    id = slug || params.get("id"),
    [page, set] = useState(1),
    [status, filter] = useState(""),
    [term, type] = useState(params.get("search") || "");
  const summary = useData("/orders/summary"),
    q = useData(
      id
        ? "/orders/" + encodeURIComponent(id)
        : priv
          ? "/private-orders?page=" + page + "&page_size=25"
          : "/orders?page=" +
            page +
            "&page_size=25" +
            (status ? "&status=" + status : "") +
            (term ? "&search=" + encodeURIComponent(term) : ""),
      30000,
    ),
    a = useAction();
  return (
    <div className="stack">
      <section className="card stack">
        <div className="strip">
          <a href="/orders">
            {labels.orders} · {summary.data?.total}
          </a>
          <a href="/orders?private=1">
            {t("طلبات خاصة", "Private orders", "Commandes privées")}
          </a>
          <a href="/massorder">{labels.massorder}</a>
        </div>
        {!priv && !id && (
          <div className="row">
            <input
              aria-label={search}
              placeholder={search}
              value={term}
              onChange={(e) => {
                type(e.target.value);
                set(1);
              }}
            />
            <select
              aria-label="Status"
              value={status}
              onChange={(e) => {
                filter(e.target.value);
                set(1);
              }}
            >
              <option value="">
                {t("كل الحالات", "Any status", "Tous les états")}
              </option>
              {Object.entries(summary.data?.statuses || {}).map(([k, v]) => (
                <option key={k} value={k}>
                  {k} · {String(v)}
                </option>
              ))}
            </select>
          </div>
        )}
      </section>
      <State q={q} />
      <Feedback a={a} />
      {(id && q.data ? [q.data] : q.data?.items || []).map((x: any) => (
        <article key={x.id} className="card stack">
          <div className="row spread">
            <b>{x.service_name || x.service_id}</b>
            <span className="tag">{x.status}</span>
          </div>
          <small>
            {date(x.created_at)} · × {x.quantity} ·{" "}
            {money(x.customer_charge ?? x.amount_paid, x.currency)}
          </small>
          <CopyText value={x.id} />
          {priv || id ? (
            <Fields data={x.input_data || x.customer_input} />
          ) : (
            <a href={"/orders/" + x.id}>
              {t("تفاصيل الطلب", "Order details", "Détails")}
            </a>
          )}
          {!priv && x.status === "pending" && (
            <button
              disabled={a.busy}
              onClick={() =>
                confirm(
                  t("إلغاء الطلب؟", "Cancel order?", "Annuler la commande ?"),
                ) && a.run(() => api("/orders/" + x.id + "/cancel", {}))
              }
            >
              {t("إلغاء الطلب", "Cancel order", "Annuler")}
            </button>
          )}
          <a href={"/support?order=" + x.id}>{labels.support}</a>
        </article>
      ))}
      <Pager page={page} set={set} total={q.data?.total} />
    </div>
  );
}
export function Bulk() {
  const [value, type] = useState(""),
    [preview, set] = useState<any>(),
    [id, track] = useState(params.get("batch") || ""),
    [key, renew] = useState(""),
    a = useAction(),
    q = useData(id ? "/orders/bulk/" + id : "", 20000);
  return (
    <div className="card stack">
      <a href="/services">{labels.services} · ID</a>
      <label>
        {t(
          "طلب واحد في كل سطر",
          "One order per line",
          "Une commande par ligne",
        )}
        <textarea
          dir="ltr"
          rows={8}
          disabled={a.busy}
          placeholder="Service UUID | URL | Quantity"
          value={value}
          onChange={(e) => {
            set(null);
            type(e.target.value);
          }}
        />
      </label>
      <button
        disabled={!value.trim() || a.busy}
        onClick={() =>
          a.run(async () => {
            set(await api("/orders/bulk/preview", { text: value.trim() }));
            renew(crypto.randomUUID());
          })
        }
      >
        {t("معاينة", "Preview", "Aperçu")}
      </button>
      {preview?.lines.map((x: any) => (
        <Fields key={x.line} data={x} />
      ))}
      <Fields data={preview?.totals_by_currency} />
      {preview?.valid && (
        <button
          className="primary"
          disabled={a.busy}
          onClick={() =>
            a.run(async () => {
              const r = await api(
                "/orders/bulk",
                {
                  text: value.trim(),
                  quote_tokens: Object.fromEntries(
                    preview.lines.map((x: any) => [x.line, x.quote_token]),
                  ),
                },
                "POST",
                key,
              );
              track(r.id);
              history.replaceState(null, "", "?batch=" + r.id);
              set(null);
              type("");
            })
          }
        >
          {confirmText}
        </button>
      )}
      <Feedback a={a} />
      <State q={q} />
      {q.data && (
        <>
          <CopyText value={id} />
          <Fields data={q.data} />
          {q.data.orders.map((o: any) => (
            <Fields data={o} key={o.order_id} />
          ))}
        </>
      )}
    </div>
  );
}
