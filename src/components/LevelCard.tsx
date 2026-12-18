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
  next_level: { name: Record<string, string> } | null;
  status: string;
  progress_percent: number | null;
};

export function LevelCard() {
  const { data, isPending } = useData<LevelResponse>("/me/account-level");
  if (isPending) return <span className="skeleton" />;
  const level = data?.current_level;
  if (!data?.program_enabled || !level || level.is_demo) return null;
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
      className="menu-level"
      style={{ "--tier": level.color } as CSSProperties}
    >
      <span className="tier-line">
        <strong>
          <Icon />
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
    </a>
  );
}
