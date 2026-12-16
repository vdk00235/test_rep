import { ArrowUpRight, Plus, Nfc, PackageCheck } from "lucide-react";
import type { CSSProperties } from "react";
import {
  FaXTwitter,
  FaYoutube,
  FaFacebook,
  FaInstagram,
  FaTiktok,
  FaSnapchat,
  FaTelegram,
  FaSpotify,
} from "react-icons/fa6";
import { labels, t } from "../i18n";
import { useData } from "../hooks/data";
import { money } from "./ui";
const socials = [
  {
    name: "Instagram",
    code: "instagram",
    Icon: FaInstagram,
    className: "instagram",
  },
  { name: "TikTok", code: "tiktok", Icon: FaTiktok, className: "tiktok" },
  { name: "YouTube", code: "youtube", Icon: FaYoutube, className: "youtube" },
  {
    name: "Facebook",
    code: "facebook",
    Icon: FaFacebook,
    className: "facebook",
  },
  { name: "X", code: "twitter", Icon: FaXTwitter, className: "x-twitter" },
  {
    name: "Snapchat",
    code: "snapchat",
    Icon: FaSnapchat,
    className: "snapchat",
  },
  {
    name: "Telegram",
    code: "telegram",
    Icon: FaTelegram,
    className: "telegram",
  },
];
export function Brand() {
  return (
    <a className="brand" dir="ltr" href="/">
      <img width="42" height="42" src="/mark.svg" alt="" />
      <span>
        RSH<b>Q</b>
        <small>DIGITAL SERVICES</small>
      </span>
    </a>
  );
}
const networks = [
  ...socials,
  { name: "Spotify", code: "spotify", Icon: FaSpotify, className: "spotify" },
];
const offers = [
  t("متابعون وريلز", "Followers & reels", "Abonnés et Reels"),
  t("مشاهدات وبث مباشر", "Views & live", "Vues et direct"),
  t("مشتركون ومشاهدات", "Subscribers & views", "Abonnés et vues"),
  t("صفحات وإعجابات", "Pages & likes", "Pages et mentions J’aime"),
  t("متابعون وإعادة نشر", "Followers & reposts", "Abonnés et republications"),
  t("متابعون وقصص", "Followers & stories", "Abonnés et stories"),
  t("أعضاء ومشاهدات", "Members & views", "Membres et vues"),
  t("استماعات ومتابعون", "Streams & follows", "Écoutes et abonnés"),
];
export function Orbit() {
  return (
    <div
      className="solar-system"
      role="img"
      aria-label={t(
        "منصات التواصل تدور حول شعار RSHQ",
        "Social platforms orbit the RSHQ logo",
        "Les plateformes sociales orbitent autour du logo RSHQ",
      )}
    >
      <div className="solar-core">
        <img src="/mark.svg" alt="" />
      </div>
      <svg
        className="tracks"
        viewBox="0 0 300 300"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="150" cy="150" r="72" />
        <circle cx="150" cy="150" r="97" strokeDasharray="2 7" />
        <circle cx="150" cy="150" r="123" />
        <ellipse
          cx="150"
          cy="150"
          rx="148"
          ry="52"
          transform="rotate(-24 150 150)"
        />
      </svg>
      {socials.map(({ name, Icon, className }, i) => (
        <span
          key={name}
          className={"planet-orbit planet " + className}
          style={
            {
              "--phase": (i < 4 ? i * 25 + 8 : ((i - 4) * 100) / 3 + 19) + "%",
            } as CSSProperties
          }
        >
          <Icon />
        </span>
      ))}
    </div>
  );
}
export function PlatformShowcase() {
  const supported = useData<{ items: { id: string; code: string }[] }>(
    "/platforms/supported",
  );
  return (
    <div className="platform-showcase">
      {networks.map(({ name, code, Icon, className }, i) => {
        const match = supported.data?.items.find(
          (x) =>
            x.code.toLowerCase() === code ||
            (code === "twitter" && ["x", "x-twitter"].includes(x.code)),
        );
        return (
          <a
            className={"platform-tile " + className}
            key={code}
            href={
              match
                ? "/services?platform=" + encodeURIComponent(match.id)
                : "/services?q=" + encodeURIComponent(code)
            }
          >
            <span className="platform-icon">
              <Icon />
            </span>
            <span>
              <b dir="ltr">{name}</b>
              <small>{offers[i]}</small>
            </span>
            <ArrowUpRight className="platform-plus" />
          </a>
        );
      })}
    </div>
  );
}
export function Wallet({
  user,
  balance,
  pending = false,
}: {
  user: any;
  balance: any;
  pending?: boolean;
}) {
  return (
    <section className="wallet stack" dir="ltr">
      <div className="row spread">
        <Nfc />
        <strong>◉ &nbsp; R S H Q</strong>
      </div>
      <div className="row spread">
        <svg width="44" height="34" viewBox="0 0 44 34">
          <defs>
            <linearGradient id="gold" x2="1" y2=".6">
              <stop stopColor="#a86d25" />
              <stop offset=".5" stopColor="#ffe290" />
              <stop offset="1" stopColor="#bf8644" />
            </linearGradient>
          </defs>
          <rect width="44" height="34" rx="7" fill="url(#gold)" />
          <path
            d="M0 10H44M0 24H44M14 0V34M30 0V34"
            fill="none"
            stroke="#58381188"
          />
        </svg>
        <div className="amount">
          <small>
            {t("الرصيد المتاح", "Available balance", "Solde disponible")}
          </small>
          <b>
            {pending ? (
              <span className="skeleton stub" />
            ) : (
              money(balance?.available_balance, balance?.currency)
            )}
          </b>
        </div>
      </div>
      <div className="row spread">
        <a className="primary" href="/addfunds">
          <Plus />
          {t("شحن", "Top up", "Recharger", "باڵانس")}
        </a>
        <strong>
          •••• &nbsp; {user?.username ?? <span className="skeleton stub" />}
        </strong>
      </div>
    </section>
  );
}
export function Metric() {
  const q = useData("/public/metrics");
  return (
    <section className="card metric">
      <span className="tile">
        <PackageCheck />
      </span>
      <div>
        <small>
          <i />
          {t("طلبات منفّذة في الموقع", "Site orders", "Commandes du site")}
        </small>
        <h2>
          {q.isPending ? (
            <span className="skeleton stub" />
          ) : (
            (q.data?.site_order_count?.toLocaleString("en-US") ?? "—")
          )}
        </h2>
      </div>
      <svg viewBox="0 0 200 28">
        <path
          d="M0 14H83L90 6 96 25 103 2 110 20 116 14H200"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
    </section>
  );
}
export function Promo() {
  return (
    <section className="promo dots">
      <Orbit />
      <h2>
        {t("كل منصاتك", "Your platforms", "Vos plateformes")}{" "}
        <em>{t("في مكان واحد", "in one place", "au même endroit")}</em>
      </h2>
      <p>
        {t(
          "خدمات المنصات الاجتماعية في لوحة واحدة",
          "Social platform services in one place",
          "Les services sociaux réunis en un seul endroit",
        )}
      </p>
      <a href={location.pathname.endsWith("/services") ? "/faq" : "/services"}>
        {location.pathname.endsWith("/services") ? labels.faq : labels.services}{" "}
        ←
      </a>
    </section>
  );
}
