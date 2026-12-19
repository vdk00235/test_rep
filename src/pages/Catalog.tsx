import { useCatalogPages } from "../hooks/catalog";
import { createElement, useState, useEffect } from "react";
import { Search, Blocks, Wallet, User, Plus } from "lucide-react";
import { labels, params, route, search, slug, t, empty } from "../i18n";
import { useAction, useData } from "../hooks/data";
import { api } from "../api/client";
import { Platform } from "../components/Platform";
import { Guide } from "../features/Guide";
import { Checkout } from "../features/Checkout";
import { LevelCard } from "../components/LevelCard";
import { Promo } from "../components/Visuals";
import { Feedback, Pager, State, money, CopyText } from "../components/ui";
import type { components } from "../types/api";
type S = components["schemas"]["ServiceDTO"];
function Request() {
  const a = useAction();
  const [key, set] = useState<string>(crypto.randomUUID());
  return (
    <details className="card service-request">
      <summary>
        {t(
          "لم تجد خدمتك؟ اطلب إضافتها",
          "Request a missing service",
          "Demander un service",
        )}
      </summary>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          a.run(async () => {
            await api(
              "/service-requests",
              Object.fromEntries(new FormData(form)),
              "POST",
              key,
            );
            form.reset();
            set(crypto.randomUUID());
          });
        }}
      >
        <label>
          {t("الاسم", "Name", "Nom")}
          <input name="contact_name" required />
        </label>
        <label>
          {labels.services}
          <input name="service_name" required />
        </label>
        <label>
          {t("التفاصيل", "Details", "Détails")}
          <textarea required name="details" />
        </label>
        <button className="primary" disabled={a.busy}>
          {t("إرسال", "Send", "Envoyer")}
        </button>
        <Feedback a={a} />
      </form>
    </details>
  );
}
export function Catalog({ user }: { user: any }) {
  const home = route === "dashboard",
    id = params.get("service") || slug;
  const requestedQuantity = Number(params.get("quantity"));
  const initialQuantity = Number.isSafeInteger(requestedQuantity) && requestedQuantity > 0
    ? requestedQuantity
    : undefined;
  const [platform, pick] = useState(params.get("platform") || ""),
    [category, select] = useState(params.get("category") || ""),
    [page, setPage] = useState(1),
    [text, type] = useState(params.get("q") || ""),
    [q, filter] = useState(text),
    [chosen, choose] = useState(id);
  const platforms = useData<components["schemas"]["SupportedPlatformList"]>(
    "/platforms/supported",
  ),
    owned = useData("/private-services"),
    manual = platform === "private";
  const suffix = platform ? "&platform_id=" + encodeURIComponent(platform) : "";
  const categories = useCatalogPages<
    components["schemas"]["CategoryPage"]["items"][number]
  >(manual ? "" : "/categories?provider_supported=true" + suffix, 100, true);
  const path = manual
    ? ""
    : "/services?provider_supported=true" +
    suffix +
    (category ? "&category_id=" + encodeURIComponent(category) : "") +
    (q ? "&q=" + encodeURIComponent(q) : "");
  const pages = useCatalogPages<S>(home ? path : "", 25);
  const services = useData<components["schemas"]["ServicePage"]>(
    !home && path ? path + "&page_size=25&page=" + page : "",
  );
  const [slowPath, markSlow] = useState("");
  useEffect(() => {
    if (!home || !path || !pages.isPending) return;
    const timer = setTimeout(() => markSlow(path), 3500);
    return () => clearTimeout(timer);
  }, [home, path, pages.isPending]);
  const fallback =
    home && !manual && (pages.isError || slowPath === path) && !pages.data;
  const recent = useData(
    home || services.isError ? "/services/recent?limit=6" : "",
  );
  const alternatives =
    fallback && !category && !platform
      ? (recent.data?.items || []).filter((x: S) =>
        x.name.toLowerCase().includes(q.toLowerCase()),
      )
      : [];
  const priv = owned.data?.items || [],
    list: S[] = manual
      ? priv.filter(
        (s: S) =>
          (!category || s.category_id === category) &&
          s.name.toLowerCase().includes(q.toLowerCase()),
      )
      : home
        ? pages.items
        : services.data?.items || [];
  const cats = manual
    ? priv
      .map((x: S) => ({ name: x.category_name, id: x.category_id }))
      .filter(
        (x: any, i: number, l: any[]) =>
          l.findIndex((a) => a.id === x.id) === i,
      )
    : categories.items;
  const current = [...priv, ...list].find((s) => s.id === chosen);
  const selected = chosen || alternatives[0]?.id;
  useEffect(() => {
    if (selected && !chosen && fallback) choose(selected);
  }, [selected, chosen, fallback]);
  const detail = useData(
    selected && !current ? "/services/" + encodeURIComponent(selected) : "",
  );
  const s = current || detail.data || (home && !chosen ? list[0] : null);
  const w = useData(user ? "/wallets" : "");
  const balance =
    w.data?.wallets?.find(
      (x: any) => x.currency === localStorage.getItem("wallet"),
    ) || w.data?.wallets?.[0];
  const available = money(balance?.available_balance, balance?.currency);
  function reset() {
    setPage(1);
    choose("");
  }
  return (
    <div className="stack">
      {home && (
        <div className="summary">
          <section className="card greeting dots">
            <small>
              <i />
              {t("أهلاً", "Hello", "Bonjour", "سڵاو")}،{" "}
              {user?.username ?? <span className="skeleton stub" />}
            </small>
            <h1>
              {t(
                "مرحبًا بك في عالم ",
                "Welcome to the world of ",
                "Bienvenue dans le monde de ",
                "بەخێربێیت بۆ جیهانی ",
              )}
              <em>
                {t("الشهرة", "fame", "la célébrité", "بەناوبانگی")}
              </em>
            </h1>
          </section>
          <a href="/addfunds" className="balance-card" title={labels.addfunds}>
            <span className="balance-main">
              <span className="tile">
                <Wallet />
              </span>
              <span>
                <small>
                  {t(
                    "الرصيد المتاح",
                    "Available balance",
                    "Solde disponible",
                    "باڵانسی بەردەست",
                  )}
                </small>
                <b
                  dir="ltr"
                  className={available.length > 12 ? "long-amount" : undefined}
                >
                  {!user || w.isPending ? (
                    <span className="skeleton stub" />
                  ) : (
                    available
                  )}
                </b>
              </span>
            </span>
            <span className="primary balance-charge">
              <Plus />
              {labels.addfunds}
            </span>
            <span className="balance-owner">
              <strong>
                {t("أهلاً،", "Hello,", "Bonjour,", "سڵاو،")}{" "}
                <bdi>{user?.username}</bdi>
              </strong>
              <span className="profile-disc">
                <User fill="currentColor" />
              </span>
            </span>
          </a>
          <LevelCard dashboard />
        </div>
      )}
      <div className={home ? "split" : "catalog"}>
        <div className="stack">
          <section className="card stack form">
            <b className="label">
              {t("المنصات", "Platforms", "Plateformes", "پلاتفۆرمەکان")}
            </b>
            {platforms.error && <State q={platforms} />}
            <div aria-live="polite">
              {(platforms.isFetching || platforms.waitingForSession) &&
                !platforms.data && <div className="skeleton" />}
            </div>
            <div className={home ? "strip platform-strip dashboard-platforms" : "strip platform-strip"}>
              {[
                { id: "", name: t("الكل", "All", "Tous"), code: "all" },
                ...(priv.length
                  ? [
                    {
                      id: "private",
                      name: t("خدمات خاصة", "Private", "Privé"),
                      code: "private",
                    },
                  ]
                  : []),
                ...(platforms.data?.items || []),
              ].map((x) => (
                <button
                  key={x.id}
                  aria-pressed={platform === x.id}
                  className={platform === x.id ? "active" : ""}
                  onClick={() => {
                    pick(x.id);
                    select("");

                    reset();
                  }}
                >
                  {x.id ? <Platform code={x.code} /> : home ? (
                    <span className="social all-platforms" aria-hidden><Blocks /></span>
                  ) : <Blocks />}
                  {x.name}
                </button>
              ))}
            </div>
            {/*<form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                filter(text);
                reset();
              }}
            >
              <input
                aria-label={search}
                placeholder={search + " · " + labels.services}
                value={text}
                onChange={(e) => type(e.target.value)}
              />
              <button aria-label={search}>
                <Search />
              </button>
            </form>*/}
            <label>
              {t("القسم", "Category", "Catégorie", "بەش")}

              <select
                value={category}
                onChange={(e) => {
                  select(e.target.value);
                  reset();
                }}
              >
                <button type="button">
                  {createElement("selectedcontent", { dir: "auto" })}
                </button>
                <option value="">
                  {t("جميع الأقسام", "All categories", "Toutes les catégories")}
                </option>
                {cats.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            {!manual && categories.error && <State q={categories} />}
            {(categories.isFetching || categories.waitingForSession) && (
              <span className="skeleton" />
            )}
            {fallback && (
              <div className="limit-note">
                {platform || category
                  ? t(
                    "تعذر تحميل هذا القسم. اعرض أحدث الخدمات المتاحة أو أعد المحاولة.",
                    "Category unavailable. See recent services or retry.",
                    "Catégorie indisponible. Voir les services récents ou réessayer.",
                  )
                  : t(
                    "القائمة الكاملة غير متاحة. نعرض أحدث الخدمات فقط.",
                    "Full list unavailable. Showing recent services.",
                    "Catalogue indisponible. Services récents uniquement.",
                  )}
                {(platform || category) && (
                  <button
                    onClick={() => {
                      pick("");
                      select("");
                      filter("");
                      type("");
                      reset();
                    }}
                  >
                    {t("أحدث الخدمات", "Recent services", "Services récents")}
                  </button>
                )}
                {pages.isFetching ? (
                  <span className="skeleton" />
                ) : (
                  <button onClick={() => pages.refetch()}>
                    {t("إعادة المحاولة", "Retry", "Réessayer")}
                  </button>
                )}
              </div>
            )}
            {home && (
              <label>
                {labels.services}

                <select
                  className="service-picker"
                  aria-label={labels.services}
                  value={s?.id || selected || ""}
                  disabled={!list.length && !alternatives.length && !s}
                  onChange={(e) => choose(e.target.value)}
                >
                  <button type="button">
                    {createElement("selectedcontent", { dir: "auto" })}
                  </button>
                  {!list.length && !alternatives.length && !s && (
                    <option value="">—</option>
                  )}
                  {alternatives.map((x: S) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                  {s &&
                    !alternatives.some((x: S) => x.id === s.id) &&
                    !list.some((x) => x.id === s.id) && (
                      <option value={s.id}>{s.name}</option>
                    )}
                  {list.map((x) => (
                    <option value={x.id} key={x.id}>
                      {x.name}
                    </option>
                  ))}
                </select>
                {s && (
                  <small className="service-picker-rate">
                    {money(s.customer_rate, s.currency)} / {s.rate_basis}
                  </small>
                )}
              </label>
            )}
            {owned.error && !manual && <State q={owned} />}
            {!fallback && (
              <State q={manual ? owned : home ? pages : services} />
            )}
            { /*{home && !manual && pages.hasNextPage && (
              <button
                disabled={pages.isFetching}
                onClick={() => pages.fetchNextPage()}
              >
                {t(
                  "عرض المزيد من الخدمات",
                  "More services",
                  "Plus de services",
                )}
              </button>
            )}*/}
            {pages.isFetchingNextPage && <span className="skeleton" />}
            {manual && !list.length && empty}
            <State q={detail} />
            {!home &&
              list.map((x) => (
                <article className="service" key={x.id}>
                  <a href={"/services/" + x.id}>
                    <small>
                      {x.platform_name} / {x.category_name}
                    </small>
                    <h3 dir="auto">{x.name}</h3>
                    <b dir="ltr">{money(x.customer_rate, x.currency)}</b> ·{" "}
                    {x.min_quantity} – {x.max_quantity}
                  </a>
                  <CopyText value={x.id} />
                </article>
              ))}
            {!manual && !home && (
              <Pager
                page={page}
                set={(n) => {
                  setPage(n);
                  choose("");
                }}
                total={services.data?.total || 0}
              />
            )}
            {home && s && user && <Checkout key={s.id} s={s} user={user} initial={s.id === id ? { quantity: initialQuantity } : undefined} />}
          </section>
          {home && <Guide />}
          {user && <Request />}
        </div>
        <div className="stack side">
          {!home && s ? (
            <section className="card stack">
              <Checkout key={s.id} s={s} user={user} initial={s.id === id ? { quantity: initialQuantity } : undefined} />
            </section>
          ) : (
            <section className="card">
              <Promo />
            </section>
          )}
          {(home || services.isError) && (
            <section className="card stack">
              <h3>
                {t("أحدث الخدمات", "Recent services", "Services récents")}
              </h3>
              <State q={recent} />
              {recent.data?.items.map((x: any) => (
                <a
                  key={x.id}
                  href={
                    home ? "/dashboard?service=" + x.id : "/services/" + x.id
                  }
                >
                  {x.name}
                </a>
              ))}
              <a href="/updates">{labels.updates} ←</a>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
