import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Copy,
  Check,
  Headset,
  PackageSearch,
  PenLine,
  ShoppingBag,
  Wallet,
  Flag,
  Trash2,
  X,
  Sparkles,
  RotateCw,
} from "lucide-react";
import { api } from "../api/client";
import { useData } from "../hooks/data";
import { labels, lang, t } from "../i18n";
import { State, money, date } from "../components/ui";
import { Checkout } from "../features/Checkout";
import "../styles/assistant.css";

type Offer = {
  id: string;
  name: string;
  currency: string;
  customer_rate: string;
  rate_basis: number;
  min_quantity: number;
  max_quantity: number;
};
type RecordInfo = {
  id: string;
  status: string;
  name?: string;
  private?: boolean;
  quantity?: number;
  amount?: string;
  currency?: string;
  date: string;
};
type Card = {
  turn_id?: string;
  receipt?: string;
  action: string;
  record?: RecordInfo;
  specific?: boolean;
  services?: Offer[];
  service?: Offer;
  subject?: string;
  body?: string;
  quantity?: number;
  link?: string;
};
type Turn = {
  message: string;
  answer: string;
  suggestions: string[];
  card: Card;
};
const endpoint = "/customer-assistant";
const starters = [
  {
    icon: PackageSearch,
    text: t(
      "وين وصل آخر طلب؟",
      "Track my last order",
      "Suivre ma commande",
      "دوایین داواکاریم",
    ),
  },
  {
    icon: ShoppingBag,
    text: t(
      "رشّح لي خدمة",
      "Find a service",
      "Trouver un service",
      "خزمەتگوزاری بدۆزەوە",
    ),
  },
  {
    icon: PenLine,
    text: t(
      "اكتب لي محتوى",
      "Help me write",
      "Créer du contenu",
      "ناوەڕۆکم بۆ بنووسە",
    ),
  },
  {
    icon: Wallet,
    text: t("كيف أشحن رصيدي؟", "How do I top up?", "Comment recharger ?"),
  },
  {
    icon: Flag,
    text: t(
      "أريد الإبلاغ عن مشكلة",
      "Report a problem",
      "Signaler un problème",
    ),
  },
];
const states: Record<string, string> = {
  pending: t("قيد الانتظار", "Pending", "En attente"),
  submission_unknown: t("تعذّر تأكيد إرسال الطلب", "Submission unconfirmed", "Envoi non confirmé", "ناردنی داواکاری پشتڕاست نەکراوەتەوە"),
  pending_review: t("قيد المراجعة", "Under review", "En révision"),
  processing: t("قيد التنفيذ", "Processing", "En cours"),
  in_progress: t("قيد التنفيذ", "In progress", "En cours"),
  completed: t("مكتمل", "Completed", "Terminée"),
  approved: t("مقبول", "Approved", "Approuvé"),
  paid: t("تم الدفع", "Paid", "Payé"),
  rejected: t("مرفوض", "Rejected", "Refusé"),
  failed: t("تعذّر التنفيذ", "Failed", "Échec"),
  cancelled: t("ملغي", "Cancelled", "Annulé"),
  canceled: t("ملغي", "Cancelled", "Annulé"),
  refunded: t("مسترد", "Refunded", "Remboursé"),
  partial: t("مكتمل جزئيًا", "Partial", "Partiel"),
};
function remember(card: Card, id: string) {
  if (!card.turn_id) return;
  void api(endpoint + "/receipt", {
    turn_id: card.turn_id,
    resource_id: id,
  }).catch(() => {
    /* The order or ticket is already saved. */
  });
}
function Report({ card }: { card: Card }) {
  const [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [ticket, done] = useState(card.receipt || "");
  if (ticket)
    return (
      <a href="/support">
        {t("تم إرسال البلاغ", "Report sent", "Signalement envoyé")} ·{" "}
        <bdi>#{ticket.slice(0, 8)}</bdi> <ArrowUpRight />
      </a>
    );
  return (
    <form
      className="buddy-action"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const fields = Object.fromEntries(new FormData(e.currentTarget));
        wait(true);
        fail("");
        try {
          const result = await api("/support/tickets", fields);
          done(result.id);
          remember(card, result.id);
        } catch (e) {
          fail((e as Error).message);
        } finally {
          wait(false);
        }
      }}
    >
      <label>
        {t("موضوع البلاغ", "Subject", "Objet")}
        <input
          name="subject"
          required
          maxLength={180}
          defaultValue={card.subject}
        />
      </label>
      <label>
        {t("التفاصيل", "Details", "Détails")}
        <textarea
          name="body"
          required
          rows={4}
          maxLength={5000}
          defaultValue={card.body}
        />
      </label>
      {error && <small role="alert">{error}</small>}
      <button disabled={busy} className="primary">
        {busy ? "…" : t("إرسال البلاغ للدعم", "Submit report", "Envoyer")}
      </button>
    </form>
  );
}
function Purchase({
  offer,
  card,
  user,
}: {
  offer: Offer;
  card: Card;
  user: unknown;
}) {
  const info = useData("/services/" + offer.id);
  return (
    <div className="buddy-action">
      <State q={info} />
      {info.data && (
        <Checkout
          user={user}
          s={info.data}
          initial={card}
          onPlaced={(id) => remember(card, id)}
        />
      )}
    </div>
  );
}
function Result({
  card,
  user,
  active,
}: {
  card: Card;
  user: unknown;
  active: boolean;
}) {
  const { action, record, service } = card;
  const links: Record<string, string> = {
    order: "orders",
    orders: "orders",
    funds: "addfunds",
    cancel: "orders",
    deposit: "addfunds",
    withdrawal: "withdraw",
    support: "support",
    ticket: "support",
    services: "services",
    checkout: "services",
  };
  const target = Object.hasOwn(links, action) ? links[action] : undefined;
  if (!target) return null;
  const href =
    action === "order" && record
      ? record.private
        ? "/orders?private=1"
        : "/orders/" + record.id
      : "/" + target;
  const track = ["order", "deposit", "withdrawal"].includes(action);
  return (
    <div className="buddy-result">
      {track && record && (
        <strong>
          {action === "order"
            ? t("هذه حالة طلبك", "Your order status", "Votre commande")
            : action === "deposit"
              ? t("حالة الإيداع", "Deposit status", "État du dépôt")
              : t("حالة السحب", "Withdrawal status", "État du retrait")}
        </strong>
      )}
      {track &&
        (record ? (
          <div className="buddy-record">
            <strong>
              {record.name ||
                (action === "deposit"
                  ? t("طلب الإيداع", "Deposit", "Dépôt")
                  : action === "withdrawal"
                    ? t("طلب السحب", "Withdrawal", "Retrait")
                    : labels.orders)}
            </strong>
            <span>{states[record.status] || record.status}</span>
            <small>
              <bdi>#{record.id.slice(0, 8)}</bdi> ·{" "}
              <bdi>{date(record.date)}</bdi>
            </small>
            {record.quantity && (
              <small>
                {t("الكمية", "Quantity", "Quantité")} · {record.quantity}
              </small>
            )}
            {record.amount && (
              <bdi dir="ltr">{money(record.amount, record.currency)}</bdi>
            )}
          </div>
        ) : (
          <p>
            {card.specific
              ? t(
                  "لم أجد هذا الرقم في حسابك. تحقّق منه وأرسله مجددًا.",
                  "No matching record in your account.",
                  "Aucun résultat pour ce numéro.",
                )
              : action === "order"
                ? t(
                    "ما وجدت أي طلبات في حسابك حتى الآن.",
                    "You have no orders yet.",
                    "Aucune commande.",
                  )
                : t(
                    "لا توجد طلبات مسجّلة من هذا النوع.",
                    "No requests yet.",
                    "Aucune demande.",
                  )}
          </p>
        ))}
      {(card.receipt || (active && card.subject && card.body)) && (
        <Report card={card} />
      )}
      {card.services?.length === 0 && (
        <p>
          {t(
            "لم أجد خدمة مطابقة. جرّب تغيير الكمية أو الميزانية.",
            "No match. Try changing quantity or budget.",
            "Aucun résultat. Modifiez le budget ou la quantité.",
          )}
        </p>
      )}
      {card.services?.map((o, i) => (
        <div className="buddy-offer" key={o.id}>
          <b dir="auto">
            {i + 1} · {o.name}
          </b>
          <small>
            <bdi dir="ltr">
              {money(o.customer_rate, o.currency)} / {o.rate_basis}
            </bdi>{" "}
            · {t("الكمية", "Quantity", "Quantité")}{" "}
            <bdi dir="ltr">
              {o.min_quantity} – {o.max_quantity}
            </bdi>
          </small>
          {active && (
            <button
              type="button"
              onClick={() => {
                const query = new URLSearchParams({ service: o.id });
                if (Number.isSafeInteger(card.quantity) && card.quantity! > 0)
                  query.set("quantity", String(card.quantity));
                location.assign("/" + lang + "/dashboard?" + query);
              }}
            >
              {t("اطلب هذه الخدمة", "Order this service", "Commander")}{" "}
              <ShoppingBag />
            </button>
          )}
        </div>
      ))}
      {active && service && (
        <Purchase
          key={service.id}
          offer={service}
          card={card}
          user={user}
        />
      )}
      <a href={href}>
        {labels[target]} <ArrowUpRight />
      </a>
    </div>
  );
}
function Reply({ text }: { text: string }) {
  const [copied, set] = useState(false);
  return (
    <div className="buddy-answer">
      <div dir="auto">
        {text
          .split(/(\*\*[^*]+\*\*)/g)
          .map((v, i) =>
            i % 2 ? <strong key={i}>{v.slice(2, -2)}</strong> : v,
          )}
      </div>
      <button
        type="button"
        aria-label={t("نسخ الرد", "Copy reply", "Copier")}
        onClick={async () => {
          await navigator.clipboard.writeText(text);
          set(true);
          setTimeout(() => set(false), 1800);
        }}
      >
        {copied ? <Check /> : <Copy />}
      </button>
    </div>
  );
}
export function Assistant({ user }: { user: { username: string } }) {
  const history = useData<{ enabled: boolean; items: Turn[] }>(endpoint);
  const [local, change] = useState<Turn[]>(),
    [input, type] = useState(""),
    [pending, setPending] = useState(""),
    [error, fail] = useState(""),
    [clearing, clear] = useState(false);
  const items = local ?? history.data?.items ?? [];
  const last = items[items.length - 1];
  const list = useRef<HTMLDivElement>(null),
    field = useRef<HTMLTextAreaElement>(null),
    lock = useRef(false);
  const busy = !!pending || clearing;
  const enabled = !!history.data?.enabled;
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const tail = el.querySelector<HTMLElement>(".buddy-turn:last-of-type");
    el.scrollTop =
      tail && tail.offsetHeight > el.clientHeight && !pending
        ? tail.offsetTop
        : el.scrollHeight;
  }, [items.length, pending, error]);
  useEffect(() => {
    const box = field.current;
    if (box) {
      box.style.height = "auto";
      box.style.height = Math.min(130, box.scrollHeight) + "px";
    }
  }, [input]);
  async function send(raw: string) {
    const message = raw.trim();
    if (!message || lock.current || !enabled) return;
    lock.current = true;
    setPending(message);
    type("");
    fail("");
    try {
      const r = await api(endpoint, { message, locale: lang });
      change([...items, r]);
    } catch (e) {
      type(message);
      fail(
        (e as { status?: number }).status === 429
          ? t(
              "بلغت حد الرسائل لهذه الساعة. جرّب لاحقًا.",
              "Hourly limit reached.",
              "Limite horaire atteinte.",
            )
          : t(
              "تعذّر الرد الآن. رسالتك محفوظة في الحقل لإعادة المحاولة.",
              "Could not reply. Please retry.",
              "Réessayez dans un instant.",
            ),
      );
    } finally {
      lock.current = false;
      setPending("");
    }
  }
  async function reset() {
    if (
      busy ||
      !confirm(
        t(
          "مسح المحادثة وذاكرة المساعد لهذا الحساب؟",
          "Clear chat and memory?",
          "Effacer la conversation et la mémoire ?",
        ),
      )
    )
      return;
    clear(true);
    try {
      await api(endpoint, undefined, "DELETE");
      change([]);
      type("");
      fail("");
    } catch (e) {
      fail((e as Error).message);
    } finally {
      clear(false);
    }
  }
  return (
    <section className="buddy" aria-label={labels.assistant}>
      <div className="buddy-top">
        <img src="/rshq-buddy.svg" alt="" />
        <div>
          <h1>{labels.assistant}</h1>
          <small>
            {pending
              ? t("يكتب الآن…", "Typing…", "En train d’écrire…")
              : t(
                  "معك في طلباتك ومحتواك",
                  "Orders & creative help",
                  "Commandes et contenu",
                )}
          </small>
        </div>
        <a href="/support" aria-label={labels.support}>
          <Headset />
        </a>
        {items.length > 0 && (
          <button
            disabled={busy}
            onClick={reset}
            aria-label={t("مسح المحادثة", "Clear conversation", "Effacer")}
          >
            <Trash2 />
          </button>
        )}
        <a href="/dashboard" aria-label={t("إغلاق", "Close", "Fermer")}>
          <X />
        </a>
      </div>
      <div className="buddy-log" ref={list} role="log" aria-live="polite">
        {!history.data && <State q={history} />}
        {history.data && !enabled && (
          <div className="buddy-notice">
            {t(
              "المساعد غير متاح حاليًا. يمكنك التواصل مع فريق الدعم.",
              "Assistant offline. Contact support.",
              "Assistant indisponible.",
            )}{" "}
            <a href="/support">{labels.support}</a>
          </div>
        )}
        {enabled && !items.length && !pending && (
          <div className="buddy-hello">
            <img src="/rshq-wink.svg" alt="" />
            <h2>
              {t("أهلًا", "Hello", "Bonjour", "سڵاو")} <bdi>{user.username}</bdi>
              !
            </h2>
            <p>
              {t(
                "أنا مساعد رشق. وش نبدأ فيه اليوم؟",
                "I’m your RSHQ assistant. Where shall we start?",
                "Par quoi voulez-vous commencer ?",
              )}
            </p>
            <div className="buddy-ideas">
              {starters.map(({ icon: Icon, text }) => (
                <button key={text} onClick={() => send(text)}>
                  <Icon />
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}
        {items.map((r, i) => (
          <article key={i} className="buddy-turn">
            <div className="buddy-me" dir="auto">
              {r.message}
            </div>
            <div className="buddy-them">
              {r.answer && <Reply text={r.answer} />}
              <Result
                card={r.card}
                user={user}
                active={enabled && i === items.length - 1 && !pending}
              />
            </div>
          </article>
        ))}
        {last && last.suggestions.length > 0 && !pending && enabled && (
          <div className="buddy-ideas">
            {last.suggestions.map((s) => (
              <button key={s} disabled={busy} onClick={() => send(s)}>
                <Sparkles />
                {s}
              </button>
            ))}
          </div>
        )}
        {pending && (
          <>
            <div className="buddy-me" dir="auto">
              {pending}
            </div>
            <div className="buddy-typing" role="status">
              <img src="/rshq-buddy.svg" alt={labels.assistant} />
              <i />
              <i />
              <i />
            </div>
          </>
        )}
        {error && (
          <div role="alert" className="buddy-notice">
            {error}{" "}
            <button onClick={() => send(input)} disabled={busy || !input}>
              <RotateCw />
              {t("إعادة المحاولة", "Retry", "Réessayer")}
            </button>
          </div>
        )}
      </div>
      <form
        className="buddy-compose"
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
      >
        <div>
          <textarea
            ref={field}
            rows={1}
            maxLength={3500}
            disabled={!enabled || busy}
            value={input}
            onChange={(e) => type(e.target.value)}
            aria-label={t("رسالتك", "Message", "Message")}
            placeholder={t(
              "اكتب سؤالك هنا…",
              "Ask anything…",
              "Votre question…",
            )}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                void send(input);
              }
            }}
          />
          <button
            disabled={!enabled || busy || !input.trim()}
            aria-label={t("إرسال", "Send", "Envoyer")}
          >
            <ArrowUp />
          </button>
        </div>
        
      </form>
    </section>
  );
}
