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
    ["affiliates", Users],
    ["support", Headphones],
    ["account-level", Crown],
    ["client-reviews", MessagesSquare],
  ],
  [
    ["api", Code],
    ["updates", History],
    ["massorder", Files],
    ["gift", Gift],
    ["ios", Smartphone],
  ],
  [
    ["aboutus", Info],
    ["termsofuse", ShieldCheck],
    ["blog", BookOpen],
    ["notifications", Bell],
    ["profit", Dices],
    ["cards", CreditCard],
  ],
  [
    ["withdraw", ArrowUpRight],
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
        <aside>
          <Brand />
          <div className="banner dots">
            <strong>RSHQ</strong>
            <h3>
              {t("طريقك إلى", "Grow your", "Développez votre")}{" "}
              <em>{t("الشهرة", "audience", "audience")}</em>
            </h3>
            <svg viewBox="0 0 220 46">
              <path
                d="M0 43L28 38 50 39 84 26 105 30 136 18 158 21 211 4M195 3L211 4 207 18"
                stroke="currentColor"
                strokeWidth="3"
                fill="none"
              />
            </svg>
          </div>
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
