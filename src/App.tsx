import { useEffect, lazy, Suspense } from "react";
import { route, labels, slug, t } from "./i18n";
import { CheckingSession, useAction, useData } from "./hooks/data";
import { Shell } from "./layouts/Shell";
import { Feedback, State, Title } from "./components/ui";
import { Auth } from "./pages/Auth";
import { ServicePage } from "./pages/ServicePage";
import { Catalog } from "./pages/Catalog";
import { Account, Levels } from "./pages/Account";
import { Activity } from "./pages/Activity";
import { Reading } from "./pages/Reading";
import { api, ApiError, base } from "./api/client";
import { SeoContent } from "./seo/Content";
import { applySeo, localizePublicLinks } from "./seo/runtime";
import { pages, type SeoLanguage } from "./seo/model";
import { lang } from "./i18n";
const Orders = lazy(() => import("./pages/Orders").then(m => ({ default: m.Orders })));
const Bulk = lazy(() => import("./pages/Orders").then(m => ({ default: m.Bulk })));
const Finance = lazy(() => import("./pages/Finance").then(m => ({ default: m.Finance })));
const Affiliate = lazy(() => import("./pages/Finance").then(m => ({ default: m.Affiliate })));
const Assistant = lazy(() => import("./pages/Assistant").then(m => ({ default: m.Assistant })));
function Logout() {
  const a = useAction();
  return (
    <div className="card stack">
      <button
        disabled={a.busy}
        onClick={() =>
          a.run(async () => {
            await api("/auth/logout", {});
            location.replace("/login");
          })
        }
      >
        {labels.logout}
      </button>
      <Feedback a={a} />
    </div>
  );
}
const auth = ["login", "signup", "verify-email", "resetpassword"].includes(
  route,
);
const restricted = [
  "dashboard",
  "account",
  "account-level",
  "orders",
  "massorder",
  "addfunds",
  "transactions",
  "notifications",
  "support",
  "assistant",
  "affiliates",
  "withdraw",
  "logout",
].includes(route);
export function App() {
  useEffect(() => { applySeo(); return localizePublicLinks(); }, []);
  const q = useData(auth && route !== "login" ? "" : "/auth/me");
  // React Query retains old data when a background session check fails.
  const expired = q.error instanceof ApiError && q.error.status === 401;
  const user = expired ? undefined : q.data;
  const customer =
    !!user ||
    (q.isPending &&
      !auth &&
      !restricted &&
      (localStorage.getItem("customer-layout") === "1" ||
        route === "client-reviews"));
  useEffect(() => {
    if (user) localStorage.setItem("customer-layout", "1");
    if (expired) localStorage.removeItem("customer-layout");
  }, [user, expired]);
  if (route === "ref" && slug) {
    location.replace(
      base.replace(/\/api\/v1$/, "") + "/ref/" + encodeURIComponent(slug),
    );
    return null;
  }
  if (user && route === "login") {
    location.replace("/dashboard");
    return null;
  }
  if (restricted && !user) {
    if (q.isPending)
      return (
        <main>
          <State q={q} />
        </main>
      );
    location.replace(
      "/login?next=" + encodeURIComponent(location.pathname + location.search),
    );
    return null;
  }
  return (
    <CheckingSession.Provider value={customer && !user}>
      <Shell user={user} customer={customer}>
        {!auth && route !== "assistant" && route !== "dashboard" && (
          <Title>{route === "blog" && !slug ? labels.blog : pages[slug ? `${route}/${slug}` : route]?.[lang as SeoLanguage]?.title || labels[route] || "404"}</Title>
        )}
        {route === "login" && q.error && !expired && (
          <div className="error" role="alert">
            {t(
              "تعذّر التحقق من الجلسة. تحقق من الاتصال وحاول مجدداً.",
              "Could not check your session. Check your connection and try again.",
              "Impossible de vérifier la session. Vérifiez votre connexion et réessayez.",
            )}
            <button
              type="button"
              disabled={q.isFetching}
              onClick={() => q.refetch()}
            >
              {t("إعادة المحاولة", "Retry", "Réessayer")}
            </button>
          </div>
        )}
        {route === "services" && !slug && <SeoContent />}
        <Suspense fallback={<State q={{ isFetching: true }} />}>
        {(["aboutus", "faq"].includes(route) || route === "blog" && !!slug && !!pages[`blog/${slug}`]?.[lang as SeoLanguage]) ? <SeoContent /> : route === "logout" ? (
          <Logout />
        ) : auth ? (
          <Auth />
        ) : ["services", "dashboard"].includes(route) ? (
          route === "services" && slug ? (
            <ServicePage user={user} />
          ) : (
            <Catalog user={user} />
          )
        ) : route === "assistant" ? (
          <Assistant user={user} />
        ) : route === "orders" ? (
          <Orders />
        ) : route === "massorder" ? (
          <Bulk />
        ) : ["transactions", "addfunds"].includes(route) ? (
          <Finance user={user} />
        ) : ["withdraw", "affiliates"].includes(route) ? (
          <Affiliate />
        ) : route === "account" ? (
          <Account user={user} />
        ) : route === "account-level" ? (
          <Levels />
        ) : ["notifications", "support", "updates"].includes(route) ? (
          <Activity />
        ) : (
          <Reading user={user} />
        )}
        </Suspense>
      </Shell>
    </CheckingSession.Provider>
  );
}
