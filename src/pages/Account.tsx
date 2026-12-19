import { useState } from "react";
import { api } from "../api/client";
import { labels, t, save, lang } from "../i18n";
import { State, Fields, Feedback, CopyText } from "../components/ui";
import { useAction, useData } from "../hooks/data";
import { Password } from "./Auth";
export function Keys() {
  const q = useData("/me/api-keys"),
    summary = useData("/me/api-keys/summary"),
    a = useAction(),
    [secret, set] = useState("");
  return (
    <section className="card stack">
      <h2>{t("مفاتيح API", "API keys", "Clés API")}</h2>
      <State q={summary} />
      <Fields data={summary.data} />
      <State q={q} />
      {q.data?.map((x: any) => (
        <div className="spec" key={x.id}>
          <Fields data={x} />
          {x.status !== "revoked" && (
            <div className="row">
              <button
                disabled={a.busy}
                onClick={() =>
                  a.run(() =>
                    api(
                      "/me/api-keys/" + x.id + "/status",
                      { enabled: x.status !== "active" },
                      "PATCH",
                    ),
                  )
                }
              >
                {x.status === "active"
                  ? t("تعطيل", "Disable", "Désactiver")
                  : t("تفعيل", "Enable", "Activer")}
              </button>
              <button
                disabled={a.busy}
                onClick={() =>
                  confirm(
                    t(
                      "إلغاء المفتاح نهائياً؟",
                      "Revoke permanently?",
                      "Révoquer définitivement ?",
                    ),
                  ) &&
                  a.run(() => api("/me/api-keys/" + x.id, undefined, "DELETE"))
                }
              >
                {t("إلغاء", "Revoke", "Révoquer")}
              </button>
            </div>
          )}
        </div>
      ))}
      {secret && (
        <>
          <b>
            {t(
              "انسخه الآن، يظهر مرة واحدة",
              "Copy now, shown only once",
              "Copiez la clé maintenant",
            )}
          </b>
          <CopyText value={secret} />
        </>
      )}
      <button
        disabled={a.busy || !summary.data?.api_enabled}
        onClick={() =>
          a.run(async () => set((await api("/me/api-keys", {})).secret))
        }
      >
        {t("إنشاء مفتاح", "Create key", "Créer une clé")}
      </button>
      <Feedback a={a} />
    </section>
  );
}
export function Account({ user }: { user: any }) {
  const q = useData("/me/profile"),
    d = q.data,
    a = useAction(),
    pw = useAction();
  return (
    <div className="split">
      <div className="stack">
        <section className="card stack">
          <h2>{user?.username ?? <span className="skeleton stub"/>}</h2>
          {user?.email}
          <a href="/account-level">{labels["account-level"]}</a>
          <State q={q} />
          {d && (
            <form
              className="stack"
              key={d.updated_at}
              onSubmit={(e) => {
                e.preventDefault();
                const f = Object.fromEntries(new FormData(e.currentTarget));
                a.run(async () => {
                  await api(
                    "/me/profile",
                    {
                      ...f,
                      country_code: f.country_code || null,
                      timezone_name: f.timezone_name || null,
                      expected_updated_at: d.updated_at,
                    },
                    "PATCH",
                  );
                  if (f.language !== d.language) {
                    localStorage.setItem("language", String(f.language));
                    location.reload();
                  }
                });
              }}
            >
              <label>
                {t("الاسم", "Display name", "Nom")}
                <input
                  name="display_name"
                  defaultValue={d.display_name}
                  maxLength={120}
                  disabled
                />
              </label>
              <label>
                {t("رمز الدولة", "Country code", "Pays")}
                <input
                  name="country_code"
                  defaultValue={d.country_code}
                  placeholder="IQ"
                  pattern="[a-zA-Z]{2}"
                />
              </label>
              <label>
                {t("المنطقة الزمنية", "Timezone", "Fuseau horaire")}
                <input
                  name="timezone_name"
                  defaultValue={d.timezone_name}
                  list="tz"
                />
                <datalist id="tz">
                  {Intl.supportedValuesOf("timeZone").map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </datalist>
              </label>
              <label>
                {t("لغة الحساب", "Account language", "Langue du compte")}
                <select name="language" defaultValue={d.language}>
                  {["ar", "en", "ku"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <button className="primary" disabled={a.busy}>
                {save}
              </button>
              <Feedback a={a} />
            </form>
          )}
        </section>
        <form
          className="card stack"
          onSubmit={(e) => {
            e.preventDefault();
            const f = Object.fromEntries(new FormData(e.currentTarget));
            pw.run(async () => {
              if (f.repeat !== f.new_password)
                throw Error(
                  t(
                    "الكلمتان مختلفتان",
                    "Mismatch",
                    "Mots de passe différents",
                  ),
                );
              delete f.repeat;
              await api("/auth/password/change", f);
              location.replace("/login");
            });
          }}
        >
          <Password
            name="current_password"
            title={t(
              "كلمة المرور الحالية",
              "Current password",
              "Mot de passe actuel",
            )}
          />
          <Password
            min={12}
            name="new_password"
            title={t(
              "كلمة المرور الجديدة",
              "New password",
              "Nouveau mot de passe",
            )}
          />
          <Password
            name="repeat"
            title={t("التأكيد", "Confirm", "Confirmer")}
          />
          <button disabled={pw.busy}>{save}</button>
          <Feedback a={pw} />
        </form>
      </div>
      <Keys />
    </div>
  );
}
export function Levels() {
  const q = useData("/me/account-level"),
    d = q.data,
    summary = useData("/orders/summary");
  return (
    <div className="stack">
      <State q={q} />
      {d && (
        <>
          <section className="card stack dots">
            <h2>
              {d.current_level?.name?.[lang] ||
                d.current_level?.name?.en ||
                d.status}
            </h2>
            {d.message}
            <progress max="100" value={d.progress_percent || 0} />
            <b>
              {d.amount_remaining} {d.base_currency} ·{" "}
              {d.next_level?.name?.[lang]}
            </b>
            <Fields data={d.metrics} />
            <Fields data={summary.data?.completed_spend_by_currency} />
          </section>
          <div className="grid">
            {d.levels.map((x: any) => (
              <section key={x.id} className="card stack">
                <h3>{x.name[lang] || x.name.en}</h3>
                <p>{x.description?.[lang] || x.description?.en}</p>
                <Fields data={x} />
                {x.benefits?.map((b: any, i: number) => (
                  <div key={i}>
                    <b>{b.name?.[lang] || b.name?.en}</b>
                    <p>{b.description?.[lang] || b.description?.en}</p>
                    <Fields data={b} />
                  </div>
                ))}
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
