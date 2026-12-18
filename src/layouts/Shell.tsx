import {
  PiSquaresFourDuotone,
  PiShoppingBagOpenDuotone,
  PiWalletDuotone,
  PiClipboardTextDuotone,
  PiRobotDuotone,
  PiUserCircleDuotone,
} from "react-icons/pi";
import { useState, useRef, type ReactNode } from "react";
import {
  ShoppingCart,
  Receipt,
  WalletCards,
  Layers,
  Store,
  Users,
  Headphones,
  Crown,
  MessagesSquare,
  Code,
  History,
  Files,
  Gift,
  Smartphone,
  Info,
  ShieldCheck,
  BookOpen,
  Bell,
  Dices,
  CreditCard,
  ArrowUpRight,
  Settings,
  ArrowLeftRight,
  LogOut,
  Sun,
  Moon,
  Languages,
  LayoutGrid,
  X,
  Search,
  Plus,
  User,
  Wallet,
} from "lucide-react";
import { LevelCard } from "../components/LevelCard";
import { Contact } from "../components/Contact";
import { Brand } from "../components/Visuals";
import { useData, useAction } from "../hooks/data";
import { api } from "../api/client";
import { copyright, route, t, labels, lang, langs, search } from "../i18n";
import { Feedback, money } from "../components/ui";
const groups = [
  [
    ["dashboard", ShoppingCart],
    ["orders", Receipt],
    ["addfunds", WalletCards],
    ["services", Layers],
    ["assistant", PiRobotDuotone],
  ],
  [
    ["child-panel", Store],
    /*["affiliates", Users],*/
    ["support", Headphones],
    ["account-level", Crown],
  ],
  [
    ["api", Code],
    ["gift", Gift],
  ],
  [

    ["termsofuse", ShieldCheck],
    ["blog", BookOpen],
    ["notifications", Bell],
    ["profit", Dices],
    ["cards", CreditCard],
  ],
  [
    /*["withdraw", ArrowUpRight],*/
    ["account", Settings],
    ["transactions", ArrowLeftRight],
  ],
] as const;
const publicLinks = ["login", "services", "blog", "api", "faq", "termsofuse"];
export function Shell({
  user,
  children,
  customer = !!user,
}: {
  user: any;
  children: ReactNode;
  customer?: boolean;
}) {
  const [dark, setDark] = useState(
    document.documentElement.dataset.theme === "dark",
  ),
    [term, set] = useState(""),
    [menuOpen, setMenuOpen] = useState(false),
    drawer = useRef<HTMLDialogElement>(null),
    a = useAction();
  const wallets = useData(user ? "/wallets" : ""),
    count = useData(user ? "/notifications/unread-count" : "", 60000);
  const balance =
    wallets.data?.wallets?.find(
      (x: any) => x.currency === localStorage.getItem("wallet"),
    ) || wallets.data?.wallets?.[0];
  const logout = () =>
    a.run(async () => {
      await api("/auth/logout", {}, "POST");
      location.replace("/login");
    });
  function openMenu() {
    setMenuOpen(true);
    drawer.current?.showModal();
  }
  function menu(mobile = false) {
    const filteredPublic = publicLinks
      .concat("signup")
      .filter((k) => labels[k]?.toLowerCase().includes(term.toLowerCase()));
    return (
      <>
        {mobile && (
          <>
            <div className="row spread">
              <h2>{t("الملف", "Profile", "Profil")}</h2>
              <button
                onClick={() => drawer.current?.close()}
                aria-label="Close"
              >
                <X />
              </button>
            </div>
            {customer && (
              <div className="menu-account">
                <a href="/account" className="menu-user">
                  <span className="profile-disc">
                    <User fill="currentColor" />
                  </span>
                  <span>
                    <bdi>{user?.username}</bdi>
                    <small>{labels.account}</small>
                  </span>
                  <Settings />
                </a>
                {user && menuOpen && <LevelCard />}
                <a href="/addfunds" className="menu-funds">
                  <span>
                    <small>
                      <Wallet />
                      {t(
                        "الرصيد المتاح",
                        "Available balance",
                        "Solde disponible",
                        "باڵانسی بەردەست",
                      )}
                    </small>
                    <b dir="ltr">
                      {wallets.isPending ? (
                        <span className="skeleton stub" />
                      ) : (
                        money(balance?.available_balance, balance?.currency)
                      )}
                    </b>
                  </span>
                  <span className="primary">
                    <Plus />
                    {labels.addfunds}
                  </span>
                </a>
              </div>
            )}
            <input
              aria-label={search}
              placeholder={search}
              value={term}
              onChange={(e) => set(e.target.value)}
            />
          </>
        )}
        {customer ? (
          groups.map((g, i) => (
            <div className="group" key={i}>
              <strong>
                {
                  [
                    t("روابط رئيسية", "Main links", "Navigation"),
                    t("الحساب والدعم", "Account & support", "Compte et aide"),
                    t(
                      "أدوات وخدمات",
                      "Tools and services",
                      "Outils et services",
                    ),
                    t("المزيد", "More", "Plus"),
                    t(
                      "الإعدادات والرصيد",
                      "Settings & funds",
                      "Paramètres et solde",
                    ),
                  ][i]
                }
              </strong>
              {g.map(([k, Icon]) => {
                return (
                  (!mobile ||
                    labels[k].toLowerCase().includes(term.toLowerCase())) && (
                    <a
                      className={route === k ? "active" : ""}
                      key={k}
                      href={"/" + k}
                    >
                      <Icon />
                      {labels[k]}
                    </a>
                  )
                );
              })}
            </div>
          ))
        ) : (
          <>
            <section className="public-drawer-group">
              <span className="drawer-caption">
                {t("اكتشف رشق", "EXPLORE RSHQ", "DÉCOUVRIR RSHQ")}
              </span>
              {filteredPublic
                .filter((k) => k !== "signup")
                .map((k) => {
                  const Icon = [
                    User,
                    Wallet,
                    ShoppingCart,
                    BookOpen,
                    Code,
                    MessagesSquare,
                    ShieldCheck,
                  ][publicLinks.indexOf(k)];
                  return (
                    <a className="public-drawer-link" href={"/" + k} key={k}>
                      <span className="tile">
                        <Icon />
                      </span>
                      <span>
                        {labels[k]}
                        <small>
                          {k === "services"
                            ? t(
                              "المنصات والأسعار",
                              "Platforms and prices",
                              "Plateformes et tarifs",
                            )
                            : k === "blog"
                              ? t(
                                "أفكار وإرشادات",
                                "Ideas and guides",
                                "Idées et conseils",
                              )
                              : t(
                                "تعرف على المزيد",
                                "Learn more",
                                "En savoir plus",
                              )}
                        </small>
                      </span>
                      <ArrowUpRight />
                    </a>
                  );
                })}
            </section>
            <a className="primary drawer-signup" href="/signup">
              {labels.signup}
              <ArrowUpRight />
            </a>
          </>
        )}
        {customer && (
          <button disabled={a.busy} onClick={user ? logout : undefined}>
            <LogOut />
            {labels.logout}
          </button>
        )}
        <Feedback a={a} />
      </>
    );
  }
  return (
    <div className={customer ? "inside" : "outside"}>
      {customer && (
        <aside className="app-sidebar">
          <div className="sidebar-brand">
            <Brand />
          </div>

          <section className="growth-banner">
            <div className="growth-banner__glow" />

            <div className="growth-banner__top">
              <span className="growth-banner__badge">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 16L9 11L13 14L20 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M15 6H20V11"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                {t(
                  "وجهتك للنمو الرقمي",
                  "YOUR SOCIAL GROWTH HUB",
                  "VOTRE ESPACE DE CROISSANCE"
                )}
              </span>

              <span className="growth-banner__number">01</span>
            </div>

            <h3>
              {t(
                "اجعل حضورك",
                "Make your presence",
                "Développez votre présence"
              )}{" "}
              <em>
                {t(
                  "أكثر تأثيرًا",
                  "stand out",
                  "et démarquez-vous"
                )}
              </em>
            </h3>

            <p>
              {t(
                "كل ما تحتاجه لتنمية حساباتك وإدارة خدماتك من مكان واحد.",
                "Everything you need to grow your social accounts in one place.",
                "Tout ce qu’il vous faut pour développer vos comptes sociaux au même endroit."
              )}
            </p>

            <div className="growth-banner__visual">
              <div className="growth-banner__visual-label">
                <span>
                  {t(
                    "نموك يبدأ من هنا",
                    "Growth starts here",
                    "La croissance commence ici"
                  )}
                </span>

                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 12L10 17L20 7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <svg
                className="growth-banner__chart"
                viewBox="0 0 300 85"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="rshqChartLine"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                  >
                    <stop offset="0%" stopColor="#ff9b45" />
                    <stop offset="100%" stopColor="#ffcf83" />
                  </linearGradient>

                  <linearGradient
                    id="rshqChartFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#ff9142" stopOpacity=".28" />
                    <stop offset="100%" stopColor="#ff9142" stopOpacity="0" />
                  </linearGradient>
                </defs>

                <path
                  d="M0 72 C30 65 35 68 65 53 S105 59 130 43 S175 48 195 28 S245 34 300 5 L300 85 L0 85Z"
                  fill="url(#rshqChartFill)"
                />

                <path
                  d="M0 72 C30 65 35 68 65 53 S105 59 130 43 S175 48 195 28 S245 34 300 5"
                  fill="none"
                  stroke="url(#rshqChartLine)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                <circle cx="195" cy="28" r="4" fill="#ffb46d" />
                <circle cx="300" cy="5" r="5" fill="#ffcf83" />
              </svg>
            </div>
          </section>

          {menu()}
        </aside>
      )}
      <div className="surface">
        <header>
          {!customer && <Brand />}
          {customer && (
            <>
              <div className="mobile">
                <Brand />
              </div>
              <form className="wide search" action="/services">
                <Search />
                <input
                  name="q"
                  placeholder={search + " · " + labels.services}
                />
              </form>
              <a className="mini" href="/addfunds">
                {(customer && !user) || wallets.isPending ? (
                  <span className="skeleton stub" />
                ) : (
                  money(balance?.available_balance, balance?.currency)
                )}
                <Plus />
              </a>
            </>
          )}
          {!customer && (
            <nav className="wide">
              {publicLinks.map((k) => (
                <a
                  key={k}
                  className={route === k ? "selected" : ""}
                  href={"/" + k}
                >
                  {labels[k]}
                </a>
              ))}
            </nav>
          )}
          <div className="row tools">
            {user && wallets.data?.wallets?.length > 1 && (
              <select
                className="currency wide"
                aria-label="Currency"
                value={balance.currency}
                onChange={(e) => {
                  localStorage.setItem("wallet", e.target.value);
                  location.reload();
                }}
              >
                {wallets.data.wallets.map((x: any) => (
                  <option key={x.currency}>{x.currency}</option>
                ))}
              </select>
            )}
            <label className="language" title="Language">
              <Languages />
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => {
                  localStorage.setItem("language", e.target.value);
                  location.href =
                    location.pathname.replace(/^\/(ar|en|ku|fr)(?=\/|$)/, "") +
                    location.search || "/";
                }}
              >
                {langs.map((l, i) => (
                  <option key={l} value={l}>
                    {["العربية", "English", "Français", "کوردی"][i]}
                  </option>
                ))}
              </select>
            </label>
            <button
              aria-label="Theme"
              onClick={() => {
                document.documentElement.dataset.theme = dark
                  ? "light"
                  : "dark";
                localStorage.setItem("theme", dark ? "light" : "dark");
                setDark(!dark);
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            {customer ? (
              <>
                <a
                  className="icon"
                  href="/notifications"
                  aria-label={labels.notifications}
                >
                  <Bell />
                  {count.data?.unread_count > 0 && (
                    <sup>{count.data.unread_count}</sup>
                  )}
                </a>
                <a
                  className="icon wide"
                  href="/account"
                  aria-label={labels.account}
                >
                  <Settings />
                </a>
                <button
                  className="wide"
                  onClick={user ? logout : undefined}
                  aria-label={labels.logout}
                >
                  <LogOut />
                </button>
              </>
            ) : (
              <>
                <a className="primary wide" href="/signup">
                  {labels.signup}
                </a>
                <button
                  className="mobile"
                  aria-label="Menu"
                  onClick={() => drawer.current?.showModal()}
                >
                  <LayoutGrid />
                </button>
              </>
            )}
          </div>
        </header>
        <main>{children}</main>
        {route === "login" && (
          <footer className="row center">
            <small>
              © {new Date().getFullYear()} · {copyright}
            </small>
          </footer>
        )}
        {customer && (
          <nav className="dock mobile">
            {["menu", "dashboard", "addfunds", "orders", "assistant"].map(
              (k, i) => {
                const Icon = [
                  PiUserCircleDuotone,
                  PiShoppingBagOpenDuotone,
                  PiWalletDuotone,
                  PiClipboardTextDuotone,
                  PiRobotDuotone,
                ][i];
                return (
                  <a
                    key={k}
                    href={i ? "/" + k : "#menu"}
                    onClick={(e) => {
                      if (!i) {
                        e.preventDefault();
                        openMenu();
                      }
                    }}
                    className={route === k ? "selected" : ""}
                    aria-current={route === k ? "page" : undefined}
                  >
                    {i === 4 ? (
                      <img
                        width="27"
                        height="27"
                        alt=""
                        src="/rshq-buddy.svg"
                      />
                    ) : (
                      <Icon aria-hidden />
                    )}
                    {
                      [
                        t("الملف", "Profile", "Profil"),
                        labels.dashboard,
                        t("شحن", "Top up", "Solde"),
                        t("طلباتي", "Orders", "Commandes"),
                        t("المساعد", "Assistant", "Assistant", "یاریدەدەر"),
                      ][i]
                    }
                  </a>
                );
              },
            )}
          </nav>
        )}
        <dialog
          ref={drawer}
          onClose={() => setMenuOpen(false)}
          aria-label={t("القائمة", "Navigation menu", "Menu de navigation")}
        >
          <div className="drawer-shell">
            <div className="drawer-brand">
              <Brand />
              {customer ? (
                <span className="menu-path">
                  <em>{t("القائمة", "Menu", "Menu")}</em> /{" "}
                  {route === "dashboard"
                    ? t("لوحة التحكم", "Dashboard", "Tableau de bord")
                    : labels[route] || route}
                </span>
              ) : (
                <span>MENU / {route.toUpperCase()}</span>
              )}
            </div>
            <div className="stack">{menu(true)}</div>
            <div className="drawer-bottom">
              © {new Date().getFullYear()} · {copyright}
            </div>
          </div>
        </dialog>
      </div>
    </div>
  );
}
