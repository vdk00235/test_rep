import { money } from "./ui";
import type { CSSProperties } from "react";
import {
  Award,
  Star,
  Shield,
  Gem,
  Sparkles,
  Crown,
  Trophy,
  Medal,
  Zap,
  Rocket,
  Heart,
  Flame,
  Leaf,
  Globe,
  Gift,
  CircleCheck,
  Key,
  ChartLine,
  Wallet,
  User,
  Handshake,
  Flag,
} from "lucide-react";
import { useData } from "../hooks/data";
import { lang, labels, t } from "../i18n";

const icons = {
  award: Award,
  star: Star,
  shield: Shield,
  gem: Gem,
  sparkles: Sparkles,
  crown: Crown,
  trophy: Trophy,
  medal: Medal,
  bolt: Zap,
  rocket: Rocket,
  heart: Heart,
  flame: Flame,
  leaf: Leaf,
  globe: Globe,
  gift: Gift,
  "check-circle": CircleCheck,
  key: Key,
  "chart-line": ChartLine,
  wallet: Wallet,
  user: User,
  handshake: Handshake,
  flag: Flag,
};

type LevelResponse = {
  program_enabled: boolean;
  current_level: {
    name: Record<string, string>;
    color: string;
    icon: keyof typeof icons;
    is_demo: boolean;
  } | null;
  base_currency: string;
  metrics: { completed_order_spend: string } | null;
  amount_remaining: string | null;
  next_level: { metric: string; name: Record<string, string> } | null;
  status: string;
  progress_percent: number | null;
};

export function LevelCard({ dashboard = false } = {}) {
  const { data, isPending } = useData<LevelResponse>("/me/account-level");
  if (isPending) return <span className="skeleton" />;
  if (!data?.program_enabled || data.current_level?.is_demo) return null;
  const level =
    data.current_level ??
    (dashboard && data.next_level
      ? {
          icon: "award" as const,
          color: "var(--accent)",
          name: {
            ar: "بلا مستوى",
            en: "Unranked",
            fr: "Sans niveau",
          } as Record<string, string>,
        }
      : null);
  if (!level) return null;
  const Icon = icons[level.icon] || Award;
  const next = data.next_level?.name;
  const progress =
    data.status === "incomplete_exchange_rates"
      ? null
      : data.next_level === null
        ? 100
        : data.progress_percent;
  return (
    <a
      href="/account-level"
      className={dashboard ? "menu-level dashboard-tier" : "menu-level"}
      style={{ "--tier": level.color } as CSSProperties}
    >
      <span className="tier-line">
        <strong>
          <Icon />
          {dashboard && data.current_level && (
            <span>{t("مستواك", "Level", "Niveau")}</span>
          )}
          {level.name[lang] || level.name.ar || level.name.en}
        </strong>
        <small>
          {data.next_level === null ? (
            t("أعلى مستوى", "Highest level", "Niveau maximal", "بەرزترین ئاست")
          ) : next ? (
            <>
              {t(
                "المستوى التالي",
                "Next level",
                "Niveau suivant",
                "ئاستی داهاتوو",
              )}{" "}
              <bdi>{next[lang] || next.ar || next.en}</bdi>
            </>
          ) : (
            labels["account-level"]
          )}
        </small>
      </span>
      {dashboard &&
        data.metrics &&
        data.status !== "incomplete_exchange_rates" && (
          <span className="tier-spend">
            <small>{t("إجمالي الإنفاق", "Total spent", "Total dépensé")}</small>
            <bdi dir="ltr">
              {money(data.metrics.completed_order_spend, data.base_currency)}
            </bdi>
          </span>
        )}
      {progress != null && (
        <span className="tier-progress">
          <progress
            aria-label={labels["account-level"]}
            value={progress}
            max={100}
          />
          <b dir="ltr">{progress}%</b>
        </span>
      )}
      {dashboard &&
        data.next_level &&
        progress != null &&
        data.amount_remaining != null && (
          <small>
            {data.next_level.metric === "completed_order_count"
              ? t("طلبات متبقية", "Orders remaining", "Commandes restantes")
              : data.next_level.metric === "accepted_deposits"
                ? t("المتبقي للإيداع", "Deposits remaining", "Dépôts restants")
                : t(
                    "المتبقي للإنفاق",
                    "Spend remaining",
                    "Dépenses restantes",
                  )}{" "}
            <bdi dir="ltr">
              {data.next_level.metric === "completed_order_count"
                ? Number(data.amount_remaining)
                : money(data.amount_remaining, data.base_currency)}
            </bdi>
          </small>
        )}
    </a>
  );
}
