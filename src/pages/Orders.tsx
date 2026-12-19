import { BadgeCheck, Headset, ScrollText, Clock3 } from "lucide-react";
import { useState } from "react";
import { api } from "../api/client";
import { useAction, useData } from "../hooks/data";
import { t, params, labels, slug, search, confirmText } from "../i18n";
import { ORDER_REFRESH_MS, orderProgress } from "../features/order-progress";
import {
  Feedback,
  Pager,
  State,
  money,
  date,
  Fields,
  CopyText,
} from "../components/ui";
const statuses: Record<string, string> = {
  completed: t("مكتمل", "Completed", "Terminée", "تەواو بوو"),
  processing: t("قيد التنفيذ", "Processing", "En cours", "لە جێبەجێکردندایە"),
  pending: t("قيد الانتظار", "Pending", "En attente", "چاوەڕوان"),
  submission_unknown: t("تعذّر تأكيد إرسال الطلب", "Submission unconfirmed", "Envoi non confirmé", "ناردنی داواکاری پشتڕاست نەکراوەتەوە"),
  in_progress: t("جارٍ التنفيذ", "In progress", "En cours"),
  submitted: t("تم الإرسال", "Submitted", "Envoyée"),
  partial: t("مكتمل جزئيًا", "Partial", "Partielle"),
  failed: t("فشل التنفيذ", "Failed", "Échec"),
  refunded: t("مسترد", "Refunded", "Remboursée"),
  cancelled: t("ملغي", "Cancelled", "Annulée"),
  canceled: t("ملغي", "Cancelled", "Annulée"),
  needs_review: t("قيد المراجعة", "Under review", "En révision"),
};

function DeliveryProgress({ order }: { order: any }) {
  const { known, percent, showBar } = orderProgress(order);
  const number = (value: number | null | undefined) => value == null ? "—" : value.toLocaleString(document.documentElement.lang);
  const heading = t("نسبة الإنجاز", "Delivery progress", "Progression", "ڕێژەی تەواوبوون");
  return (
    <div className="delivery-progress">
      <dl className="delivery-counts">
        <div><dt>{t("المطلوب", "Requested", "Demandé", "داواکراو")}</dt><dd><bdi>{number(order.quantity)}</bdi></dd></div>
        <div className="delivery-done"><dt>{t("المنفّذ", "Delivered", "Livré", "جێبەجێکراو")}</dt><dd><bdi>{known ? number(order.completed_quantity) : "—"}</bdi></dd></div>
        <div><dt>{t("المتبقي", "Remaining", "Restant", "ماوە")}</dt><dd><bdi>{known ? number(order.remaining_quantity) : "—"}</bdi></dd></div>
        <div className="delivery-cost"><dt>{t("التكلفة", "Cost", "Coût", "تێچوو")}</dt><dd><bdi dir="ltr">{money(order.customer_charge, order.currency)}</bdi></dd></div>
      </dl>
      {showBar && <div className="delivery-meter">
        <div className="delivery-meter-heading"><span>{heading}</span><strong aria-live="polite" aria-atomic="true">{percent == null ? "—" : <bdi dir="ltr">{percent}%</bdi>}</strong></div>
        <div className="delivery-track" role="progressbar" aria-label={heading} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent ?? undefined} aria-valuetext={percent == null ? t("بانتظار بيانات التنفيذ", "Waiting for delivery data", "En attente des données") : `${percent}%`}>
          <span style={{ width: `${percent ?? 0}%` }} />
        </div>
      </div>}
    </div>
  );
}

export function Orders() {
  const priv = params.has("private"),
    id = slug || params.get("id"),
    [page, set] = useState(1),
    [status, filter] = useState(""),
    [term, type] = useState(params.get("search") || "");
  const summary = useData("/orders/summary", 15000),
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
      ORDER_REFRESH_MS,
    ),
    a = useAction();
  return (
    <div className="stack orders-page">
      <section className="card stack orders-toolbar">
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
                  {statuses[k] || k} · {String(v)}
                </option>
              ))}
            </select>
          </div>
        )}
      </section>
      <State q={q} />
      <Feedback a={a} />
      <div className="orders-list" data-detail={id ? true : undefined}>
      {(id && q.data ? [q.data] : q.data?.items || []).map((x: any) => (
        <article key={x.id} className="card stack purchase">
          <div className="purchase-id">
            <CopyText value={x.id} short={!id && !priv} />
            {x.status === "completed" ? (
              <span className="order-seal">
                <BadgeCheck />
                {statuses.completed}
              </span>
            ) : (
              <span className="order-state">
                {statuses[x.status] || x.status.replaceAll("_", " ")}
              </span>
            )}
          </div>
          <strong dir="auto">
            {x.service_name || t("طلب خدمة", "Service order", "Commande")}
          </strong>
          <small>
            <Clock3 /> <bdi>{date(x.created_at)}</bdi>
          </small>
          {priv && <div className="order-values">
            {priv && <div>
              <small>{t("الكمية", "Quantity", "Quantité")}</small>
              <bdi>{x.quantity}</bdi>
            </div>}
            <div>
              <small>{t("التكلفة", "Cost", "Coût")}</small>
              <bdi dir="ltr">
                {money(x.customer_charge ?? x.amount_paid, x.currency)}
              </bdi>
            </div>
          </div>}
          {!priv && <DeliveryProgress order={x} />}
          {(priv || id) && <Fields data={x.input_data || x.customer_input} />}
          <div className="purchase-links">
            {!priv && !id && (
              <a href={"/orders/" + x.id}>
                <ScrollText />
                {t("تفاصيل الطلب", "Order details", "Détails")}
              </a>
            )}
            <a href={"/support?order=" + x.id}>
              <Headset />
              {labels.support}
            </a>
          </div>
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
        </article>
      ))}
      </div>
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
