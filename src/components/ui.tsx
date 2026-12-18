import { useState, type ReactNode } from "react";
import {
  Check,
  Copy,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  RotateCw,
} from "lucide-react";
import { fieldName, fieldValue } from "./fields";
import { t, empty } from "../i18n";
export function State({ q, children }: { q: any; children?: ReactNode }) {
  if ((q.isFetching || q.waitingForSession) && !q.data)
    return (
      <div className="pending-content" role="status" aria-label={t("جارٍ التحميل","Loading","Chargement")} />
    );
  if (q.error)
    return (
      <div role="alert" className="error">
        {q.error.name === "TimeoutError"
          ? t(
              "تأخر رد الخادم",
              "The server timed out",
              "Délai de réponse dépassé",
            )
          : q.error.status === 503
            ? t(
                "الخدمة غير متاحة مؤقتاً",
                "Service temporarily unavailable",
                "Service temporairement indisponible",
              )
            : q.error.message}
        <button type="button" onClick={() => q.refetch()}>
          <RotateCw size={16} />
          {t("إعادة المحاولة", "Retry", "Réessayer")}
        </button>
      </div>
    );
  return q.data?.items?.length === 0 && !children ? <p>{empty}</p> : children;
}
export function Feedback({ a }: { a: any }) {
  return (
    <>
      {a.busy && <LoaderCircle className="spin" />}
      {a.error && (
        <p className="error" role="alert">
          {a.error}
        </p>
      )}
      {a.done && (
        <p role="status" className="ok">
          {t("تم بنجاح", "Success", "Opération réussie")}
        </p>
      )}
    </>
  );
}
export function CopyText({ value, short }: { value: string; short?: boolean }) {
  const [ok, set] = useState(false);
  return (
    <button
      type="button"
      dir="ltr"
      title={short ? value : undefined}
      aria-label={short ? t("نسخ رقم الطلب", "Copy order ID", "Copier le numéro") + " " + value : undefined}
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        set(true);
        setTimeout(() => set(false), 2000);
      }}
    >
      {ok ? <Check /> : <Copy />}
      {short ? "#"+value.slice(0,8) : value}
    </button>
  );
}
export function Pager({
  page,
  set,
  total,
  size = 25,
}: {
  page: number;
  set: (n: number) => void;
  total: number;
  size?: number;
}) {
  return total > size ? (
    <div dir="ltr" className="row center">
      <button
        aria-label="Previous"
        disabled={page <= 1}
        onClick={() => set(page - 1)}
      >
        <ChevronLeft />
      </button>
      {page} / {Math.ceil(total / size)}
      <button
        aria-label="Next"
        disabled={page * size >= total}
        onClick={() => set(page + 1)}
      >
        <ChevronRight />
      </button>
    </div>
  ) : null;
}
export const date = (s: string) =>
  s ? new Date(s).toLocaleString(document.documentElement.lang) : "—";
export const money = (v: any, c = "USD") =>
  v == null
    ? "—"
    : Number(v).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }) +
      " " +
      c;
export function Fields({ data }: { data: any }) {
  return (
    <dl>
      {Object.entries(data || {}).map(([k, v]) =>
        v != null &&
        typeof v !== "object" &&
        !/token|secret|password|^id$/.test(k) ? (
          <div key={k}>
            <dt>{fieldName(k)}</dt>
            <dd dir="auto">{fieldValue(k, v)}</dd>
          </div>
        ) : null,
      )}
    </dl>
  );
}
export function Title({ children }: { children: ReactNode }) {
  return <h1 className="title">{children}</h1>;
}

