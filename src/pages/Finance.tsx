import { useState } from "react";
import { api, asset, ApiError } from "../api/client";
import { prepareDepositProof } from "../api/deposit-proof";
import { t, labels, route, confirmText, empty } from "../i18n";
import {
  State,
  Feedback,
  CopyText,
  Fields,
  Pager,
  money,
  date,
} from "../components/ui";
import { Wallet, LockKeyhole, History, Plus, User } from "lucide-react";
import { useAction, useData } from "../hooks/data";

type DepositMethod = {
  id: string; name: string; icon_url?: string;
  receiver_number: string; description?: string;
};
const isMastercard = (name: string) =>
  /mastercard|ماستركارد|ماستركارت/.test(name.toLowerCase().replace(/[\s\p{P}]/gu, ""));

function DepositMethodDetails({ method }: { method: DepositMethod }) {
  const [imageFailed, failImage] = useState(false);
  return (
    <section className="deposit-method-details" aria-label={method.name}>
      <div className="deposit-method-overview">
        {method.icon_url && !imageFailed ? (
          <a className="deposit-method-image" href={asset(method.icon_url)} target="_blank" rel="noreferrer"
            aria-label={t("عرض صورة", "View image", "Voir l’image") + " " + method.name}>
            <img src={asset(method.icon_url)} alt={method.name} onError={() => failImage(true)} />
          </a>
        ) : <div className="deposit-method-image deposit-method-placeholder"><Wallet aria-hidden /></div>}
        <div className="deposit-method-copy">
          <h3>{method.name}</h3>
          {method.description && <p dir="auto">{method.description}</p>}
        </div>
      </div>
      {method.receiver_number && <div className="deposit-method-receiver">
        <span>{t("رقم المستلم", "Recipient number", "Numéro du destinataire")}</span>
        <CopyText value={method.receiver_number} />
      </div>}
    </section>
  );
}
export function Finance({ user }: { user: any }) {
  const tx = route === "transactions",
    [currency, pick] = useState(localStorage.getItem("wallet") || ""),
    [page, set] = useState(1),
    [category, select] = useState(""),
    [method, choose] = useState(""),
    [key, renew] = useState<string>(crypto.randomUUID()),
    a = useAction();
  const wallets = useData("/wallets"),
    wallet =
      wallets.data?.wallets.find((x: any) => x.currency === currency) ||
      wallets.data?.wallets[0],
    catalog = useData(tx ? "" : "/deposit-wallet-catalog"),
    cats = [...(catalog.data?.categories || [])].map((item: any) => ({
      ...item,
      wallets: [...item.wallets].sort((a: DepositMethod, b: DepositMethod) =>
        Number(isMastercard(b.name)) - Number(isMastercard(a.name))),
    })).sort((a: any, b: any) =>
      Number(isMastercard(b.name) || b.wallets.some((w: DepositMethod) => isMastercard(w.name))) -
      Number(isMastercard(a.name) || a.wallets.some((w: DepositMethod) => isMastercard(w.name)))),
    cat = cats.find((x: any) => x.id === category) || cats[0],
    selected =
      cat?.wallets.find((x: any) => x.id === method) || cat?.wallets[0];
  const history = useData(
    tx && !wallet
      ? ""
      : (tx
          ? "/wallets/" + wallet?.currency + "/transactions"
          : "/deposit-requests") +
          "?limit=25&offset=" +
          (page - 1) * 25,
  );
  const rows = history.data?.[tx ? "transactions" : "items"];
  return (
    <div className="split">
      <div className="stack">
        <section className="funds-summary">
          <div className="funds-overview">
            <span className="funds-title">
              <Wallet />
              {t(
                "الرصيد المتاح",
                "Available balance",
                "Solde disponible",
                "باڵانسی بەردەست",
              )}
            </span>
            <span className="funds-owner">
              <User />
              <bdi title={user?.username}>{user?.username}</bdi>
            </span>
            <b className="funds-value" dir="ltr" aria-live="polite">
              {wallets.isPending ? (
                <span className="skeleton stub" />
              ) : wallet ? (
                money(wallet.available_balance, wallet.currency)
              ) : (
                t("غير متاح", "Unavailable", "Indisponible", "بەردەست نییە")
              )}
            </b>
          </div>
          {wallets.data?.wallets?.length > 1 && (
            <div className="strip">
              {wallets.data?.wallets.map((x: any) => (
                <button
                  key={x.currency}
                  aria-pressed={wallet.currency === x.currency}
                  className={wallet.currency === x.currency ? "active" : ""}
                  onClick={() => {
                    localStorage.setItem("wallet", x.currency);
                    pick(x.currency);
                    set(1);
                  }}
                >
                  {x.currency}
                </button>
              ))}
            </div>
          )}
          <div className="funds-actions">
            {wallet && (
              <span>
                <small>
                  <LockKeyhole />
                  {t(
                    "الرصيد المحجوز",
                    "Reserved balance",
                    "Solde réservé",
                    "باڵانسی گیراو",
                  )}
                </small>
                <b dir="ltr">
                  {money(wallet.reserved_balance, wallet.currency)}
                </b>
              </span>
            )}
            <a href={tx ? "/addfunds" : "/transactions"}>
              {tx ? <Plus /> : <History />}
              {tx ? labels.addfunds : labels.transactions}
            </a>
          </div>
        </section>
        <State q={wallets} />
        {!tx && (
          <section className="card stack deposit-form-card">
            <State q={catalog} />
            {!cats.length && catalog.data && empty}
            <div className="strip">
              {cats.map((x: any) => (
                <button
                  key={x.id}
                  className={cat.id === x.id ? "active" : ""}
                  onClick={() => {
                    select(x.id);
                    choose("");
                  }}
                >
                  {x.image_url && (
                    <img width="28" alt="" src={asset(x.image_url)} />
                  )}
                  {x.name}
                </button>
              ))}
            </div>
            {selected && (
              <form
                className="stack"
                key={selected.id}
                onChange={() => {
                  renew(crypto.randomUUID());
                  a.setDone(false);
                }}
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget,
                    f = new FormData(form);
                  a.run(async () => {
                    const proof = f.get("proof");
                    if (proof instanceof File)
                      f.set("proof", await prepareDepositProof(proof));
                    try {
                      await api("/deposit-requests", f, "POST", key);
                    } catch (error) {
                      if (error instanceof ApiError && (error.status === 413 ||
                          (error.status === 422 && /image|proof/i.test(error.message))))
                        throw new Error(t("تعذر قبول صورة الإثبات. اختر صورة واضحة بصيغة JPG أو PNG أو WEBP أو HEIC، بحجم حتى 18 ميغابايت قبل الضغط.", "Proof image rejected. Choose a clear JPG, PNG, WEBP or HEIC image up to 18 MiB before compression.", "Justificatif refusé. Choisissez une image JPG, PNG, WEBP ou HEIC de 18 Mio maximum avant compression."));
                      if (error instanceof TypeError || (error instanceof DOMException && ["AbortError", "TimeoutError"].includes(error.name)))
                        throw new Error(t("تعذر تأكيد إرسال الإيداع بسبب الاتصال بالخادم. تحقق من سجل الإيداعات قبل المحاولة مجددًا.", "Could not confirm the deposit submission due to a connection problem. Check deposit history before retrying.", "Envoi non confirmé à cause de la connexion. Vérifiez l’historique avant de réessayer."));
                      throw error;
                    }
                    form.reset();
                    renew(crypto.randomUUID());
                    set(1);
                  });
                }}
              >
                <label>
                  {t("طريقة الإيداع", "Payment method", "Mode de dépôt")}
                  <select
                    name="wallet_id"
                    value={selected.id}
                    onChange={(e) => choose(e.target.value)}
                  >
                    {cat.wallets.map((x: any) => (
                      <option value={x.id} key={x.id}>
                        {x.name}
                      </option>
                    ))}
                  </select>
                </label>
                <DepositMethodDetails key={selected.id} method={selected} />
                <label>
                  {t("رقم المرسل", "Sender number", "Numéro d’envoi")}
                  <input name="sender_number" required />
                </label>
                <div className="row">
                  <label>
                    {t("المبلغ", "Amount", "Montant")}
                    <input
                      type="number"
                      step="any"
                      min="0.000001"
                      name="amount"
                      required
                    />
                  </label>
                  <label>
                    {t("العملة", "Currency", "Devise")}
                    <input
                      name="currency"
                      maxLength={16}
                      required
                      placeholder="USD / IQD"
                    />
                  </label>
                </div>
                <label>
                  {t("إثبات التحويل", "Transfer proof", "Justificatif")}
                  <input type="file" name="proof" accept="image/*,.heic,.heif,.tif,.tiff,.bmp" required />
                  <small>{t("تُضغط الصور الكبيرة تلقائيًا قبل الإرسال.", "Large images are compressed automatically before upload.", "Les grandes images sont compressées automatiquement avant l’envoi.")}</small>
                </label>
                <button disabled={a.busy} className="primary">
                  {a.busy ? t("جارٍ تجهيز وإرسال الإثبات…", "Preparing and uploading proof…", "Préparation et envoi…") : t(
                    "إرسال طلب الإيداع",
                    "Submit deposit",
                    "Soumettre le dépôt",
                  )}
                </button>
              </form>
            )}
            <Feedback a={a} />
          </section>
        )}
      </div>
      <section className="card stack">
        <h2>
          {tx
            ? labels.transactions
            : t("طلبات الإيداع", "Deposit requests", "Dépôts")}
        </h2>
        <State q={history} />
        {rows?.length === 0 && tx && empty}
        {rows?.map((x: any, i: number) => (
          <article className="spec" key={i}>
            <b>
              {x.wallet_name || x.transaction_type} · {x.status}
            </b>
            <small>{date(x.created_at)}</small>
            {tx ? (
              x.entries.map((v: any, j: number) => (
                <p key={j}>
                  {v.bucket} · {money(v.amount, x.currency)}
                </p>
              ))
            ) : (
              <>
                <Fields
                  data={{
                    category: x.category_name,
                    from: x.sender_number,
                    to: x.receiver_number,
                    amount: x.requested_amount + " " + x.requested_currency,
                    USD: x.credited_usd,
                    reason: x.rejection_message,
                  }}
                />
                {x.proof_url && (
                  <a href={asset(x.proof_url)} target="_blank" rel="noreferrer">
                    {t("الإيصال", "Receipt", "Reçu")}
                  </a>
                )}
              </>
            )}
          </article>
        ))}
        <Pager
          page={page}
          set={set}
          total={
            tx
              ? (history.data?.has_more ? page + 1 : page) * 25
              : history.data?.total
          }
        />
      </section>
    </div>
  );
}
export function Affiliate() {
  const withdraw = route === "withdraw",
    q = useData("/affiliate/me"),
    methods = useData(withdraw ? "/affiliate/withdrawal-methods" : ""),
    [id, set] = useState(""),
    [key, renew] = useState<string>(crypto.randomUUID()),
    a = useAction(),
    d = q.data,
    m = methods.data?.items?.find((x: any) => x.id === id);
  return (
    <div className="stack">
      <State q={q} />
      {d && (
        <>
          <section className="card stack dots">
            <h2>
              {t("المتاح للسحب", "Available to withdraw", "Disponible")} ·{" "}
              {money(d.available)}
            </h2>
            {d.referral_url && <CopyText value={d.referral_url} />}
            <a href={withdraw ? "/affiliates" : "/withdraw"}>
              {withdraw ? labels.affiliates : labels.withdraw}
            </a>
          </section>
          <div className="split">
            <section className="card stack">
              {withdraw ? (
                <>
                  <State q={methods} />
                  <form
                    className="stack"
                    onChange={() => renew(crypto.randomUUID())}
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.currentTarget,
                        f = Object.fromEntries(new FormData(form));
                      if (confirm(confirmText + " · " + f.amount + " USD?"))
                        a.run(async () => {
                          await api("/affiliate/withdrawals", {
                            ...f,
                            idempotency_key: key,
                          });
                          form.reset();
                          set("");
                          renew(crypto.randomUUID());
                        });
                    }}
                  >
                    <label>
                      {labels.withdraw}
                      <select
                        value={id}
                        name="method_id"
                        required
                        onChange={(e) => set(e.target.value)}
                      >
                        <option value="">—</option>
                        {methods.data?.items.map((x: any) => (
                          <option key={x.id} value={x.id}>
                            {x.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    {m?.icon_url && (
                      <img width="52" alt="" src={asset(m.icon_url)} />
                    )}
                    {m?.description}
                    <label>
                      {m?.destination_label ||
                        t("الوجهة", "Destination", "Destination")}
                      <input name="destination" required />
                    </label>
                    <label>
                      USD · {d.withdrawal_minimum} – {d.available}
                      <input
                        name="amount"
                        type="number"
                        min={d.withdrawal_minimum}
                        max={d.available}
                        step="any"
                        required
                      />
                    </label>
                    <button
                      disabled={!d.enabled || !m || a.busy}
                      className="primary"
                    >
                      {labels.withdraw}
                    </button>
                    <Feedback a={a} />
                  </form>
                </>
              ) : (
                <Fields data={d} />
              )}
            </section>
            <div className="stack">
              {["withdrawals", "referrals", "visits"].map(
                (k) =>
                  Array.isArray(d[k]) && (
                    <section key={k} className="card stack">
                      <h3>{k}</h3>
                      {d[k].length === 0 && empty}
                      {d[k].map((x: any, i: number) => (
                        <Fields key={i} data={x} />
                      ))}
                    </section>
                  ),
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
