import { useState, useRef } from "react";
import { useAction, useData } from "../hooks/data";
import { api } from "../api/client";
import { t, labels, back } from "../i18n";
import { Feedback, money, State, CopyText } from "../components/ui";
import {
  micros,
  decimal,
  privateEstimate,
  payload,
  matches,
  type Field,
} from "./order";
export function Checkout({
  s,
  user,
  initial,
  onPlaced,
}: {
  s: any;
  user: any;
  initial?: { quantity?: number; link?: string };
  onPlaced?: (id: string) => void;
}) {
  const owned = s.service_type === "owned_manual",
    q = useData(owned || !user ? "" : "/services/" + s.id + "/input-fields"),
    a = useAction();
  const [review, set] = useState<any>(),
    [receipt, finish] = useState<any>(),
    key = useRef(crypto.randomUUID());
  const wallets = useData(user ? "/wallets" : "");
  const available = wallets.data?.wallets?.find(
    (w: any) => w.currency === s.currency,
  )?.available_balance;
  const [quantity, changeQuantity] = useState(
    initial?.quantity ? String(initial.quantity) : "",
  );
  const count = Number(quantity);
  const basis = BigInt(s.rate_basis || 1000);
  const valid =
    Number.isSafeInteger(count) &&
    count >= s.min_quantity &&
    count <= s.max_quantity &&
    count > 0;
  const estimate = valid
    ? decimal((micros(s.customer_rate) * BigInt(count) + basis / 2n) / basis)
    : null;
  const charge = review?.price.customer_charge ?? estimate;
  const after =
    charge != null && available != null
      ? micros(available) - micros(charge)
      : null;
  const fields: Field[] = owned
    ? (s.input_fields || []).map((x: any) => ({ ...x, name: x.key }))
    : q.data?.fields || [];
  const qty = t("الكمية", "Quantity", "Quantité", "ژمارە");
  async function prepare(f: FormData) {
    const b = payload(s, fields, f);
    if (
      !Number.isSafeInteger(b.quantity) ||
      b.quantity < s.min_quantity ||
      b.quantity > s.max_quantity
    )
      throw Error(qty);
    const price = owned
      ? { customer_charge: privateEstimate(s.customer_rate, b.quantity) }
      : await api("/quotes", b);
    if (!owned && !matches(price, b))
      throw Error(t("تعذر تثبيت السعر", "Invalid quote", "Devis invalide"));
    key.current = crypto.randomUUID();
    set({ b, price });
  }
  async function order() {
    const { b, price } = review;
    if (!owned && !matches(price, b)) {
      set(null);
      throw Error(
        t("انتهى عرض السعر، أعد المحاولة", "Quote expired", "Devis expiré"),
      );
    }
    const result = await api(
      owned ? "/private-orders" : "/orders",
      owned
        ? {
            service_id: b.service_id,
            quantity: b.quantity,
            customer_input: b.input_data,
          }
        : { ...b, quote_token: price.quote_token },
      "POST",
      key.current,
    );
    finish(result);
    onPlaced?.(result.id);
  }
  return (
    <div className="stack">
      <section className="spec">
        <b dir="auto">{s.name}</b>
        <div className="row spread">
          <strong dir="ltr">
            {money(s.customer_rate, s.currency)} / {s.rate_basis || 1000}
          </strong>
          {!user && (
            <span dir="ltr">
              {s.min_quantity} – {s.max_quantity}
            </span>
          )}
        </div>
        <p dir="auto">{s.description}</p>
        {s.instructions}
        <small>{s.expected_duration || s.capabilities?.average_time}</small>
        {Object.entries(s.capabilities || {}).map(([k, v]) =>
          v && k !== "average_time" ? (
            <span className="tag" key={k}>
              {k} {v === true ? "" : String(v)}
            </span>
          ) : null,
        )}
      </section>
      {!user ? (
        <a
          className="primary"
          href={
            "/login?next=" + encodeURIComponent("/dashboard?service=" + s.id)
          }
        >
          {labels.login}
        </a>
      ) : receipt ? (
        <div className="spec">
          {initial && (
            <b>
              {t("تم تسجيل طلبك", "Order placed", "Commande enregistrée")} ·{" "}
              {receipt.status === "pending"
                ? t("قيد الانتظار", "Pending", "En attente")
                : receipt.status}
            </b>
          )}
          <CopyText value={receipt.id} />
          <a href={owned ? "/orders?private=1" : "/orders/" + receipt.id}>
            {labels.orders}
          </a>
        </div>
      ) : (
        <>
          {!owned && <State q={q} />}
          {(owned || q.data) && (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                a.run(() => (review ? order() : prepare(f)));
              }}
            >
              <fieldset disabled={!!review || a.busy} className="stack">
                <label>
                  {qty}
                  <input
                    type="number"
                    dir="ltr"
                    name="quantity"
                    value={quantity}
                    onChange={(e) => changeQuantity(e.target.value)}
                    min={s.min_quantity}
                    max={s.max_quantity}
                    required
                    aria-describedby="quantity-range"
                  />
                  <small id="quantity-range">
                    {t("الحد الأدنى", "Minimum", "Minimum")}{" "}
                    <bdi>{s.min_quantity}</bdi> ·{" "}
                    {t("الحد الأقصى", "Maximum", "Maximum")}{" "}
                    <bdi>{s.max_quantity}</bdi>
                  </small>
                </label>
                {fields
                  .filter((x) => x.name !== "quantity")
                  .map((x) => {
                    const props = {
                      name: x.name,
                      required: x.required,
                      minLength: x.min_length ?? undefined,
                      maxLength: x.max_length ?? undefined,
                      placeholder:
                        x.name === "link" || x.type === "url"
                          ? undefined
                          : x.placeholder || undefined,
                    };
                    return (
                      <label key={x.name}>
                        {x.name === "link"
                          ? t("الرابط", "Link", "Lien")
                          : x.label || x.name}
                        {x.required ? " *" : ""}
                        {x.enum?.length || x.type === "boolean" ? (
                          <select {...props}>
                            <option value="">—</option>
                            {(x.enum || ["true", "false"]).map((v) => (
                              <option key={v}>{v}</option>
                            ))}
                          </select>
                        ) : x.multiline ? (
                          <textarea {...props} />
                        ) : (
                          <input
                            {...props}
                            defaultValue={
                              x.name === "link" ? initial?.link : undefined
                            }
                            dir={x.name === "link" ? "ltr" : "auto"}
                            type={
                              x.type === "integer"
                                ? "number"
                                : x.type === "string"
                                  ? "text"
                                  : x.type
                            }
                            min={x.minimum}
                            max={x.maximum}
                            step={x.type === "number" ? "any" : undefined}
                          />
                        )}
                      </label>
                    );
                  })}
              </fieldset>
              {(review || estimate) && (
                <section className="spec quote-box">
                  <b>
                    {review
                      ? t("إجمالي الطلب", "Order total", "Total")
                      : t(
                          "السعر التقديري",
                          "Estimated total",
                          "Total estimé",
                        )}{" "}
                    · <span dir="ltr">{money(charge, s.currency)}</span>
                  </b>
                  {wallets.isPending && <div className="skeleton" />}
                  {wallets.error && <State q={wallets} />}
                  {wallets.data && available == null && (
                    <a href="/addfunds">
                      {labels.addfunds} · {s.currency}
                    </a>
                  )}
                  {after !== null && (
                    <p>
                      {after < 0n
                        ? t("المبلغ الناقص", "Shortfall", "Montant manquant")
                        : t(
                            "الرصيد بعد الدفع",
                            "Balance after payment",
                            "Solde après paiement",
                          )}{" "}
                      ·{" "}
                      <b dir="ltr">
                        {money(
                          decimal(after < 0n ? -after : after),
                          s.currency,
                        )}
                      </b>
                    </p>
                  )}
                  {after !== null && after < 0n && (
                    <a className="primary" href="/addfunds">
                      {t(
                        "الرصيد غير كافٍ",
                        "Insufficient funds",
                        "Solde insuffisant",
                      )}{" "}
                      · {labels.addfunds}
                    </a>
                  )}
                  {review && (
                    <button
                      type="button"
                      disabled={a.busy}
                      onClick={() => set(null)}
                    >
                      {back}
                    </button>
                  )}
                </section>
              )}
              <button
                className="primary"
                disabled={a.busy || (after !== null && after < 0n)}
              >
                {review
                  ? t(
                      "تأكيد طلب الخدمة",
                      "Confirm order",
                      "Confirmer la commande",
                    ) +
                    " · " +
                    money(review.price.customer_charge, s.currency)
                  : t(
                      "طلب الخدمة · مراجعة السعر",
                      "Review order and price",
                      "Vérifier le prix",
                    )}
              </button>
            </form>
          )}
          <Feedback a={{ ...a, done: false }} />
        </>
      )}
    </div>
  );
}
