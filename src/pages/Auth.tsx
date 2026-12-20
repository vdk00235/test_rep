import { SeoContent } from "../seo/Content";
import { useState } from "react";
import { Eye, EyeOff, ArrowUpLeft, ShieldCheck } from "lucide-react";
import { route, params, labels, t, lang } from "../i18n";
import { Orbit } from "../components/Visuals";
import { State, date, Feedback } from "../components/ui";
import { useAction, useData } from "../hooks/data";
import { api, ApiError } from "../api/client";
import { HomeContent } from "./Reading";
const next = params.get("next");
const afterLogin =
  next && /^\/(?:[a-z][\w/-]*)?(\?[^\\]*)?$/.test(next) ? next : "/dashboard";
const verificationUrl = "/verify-email?next=" + encodeURIComponent(afterLogin);
export function Password({
  name = "password",
  title,
  min = 1,
}: {
  name?: string;
  title: string;
  min?: number;
}) {
  const [show, set] = useState(false);
  return (
    <label>
      {title}
      <span className="pass">
        <input
          type={show ? "text" : "password"}
          required
          minLength={min}
          name={name}
          autoComplete={min > 1 ? "new-password" : "current-password"}
        />
        <button type="button" aria-label={title} onClick={() => set(!show)}>
          {show ? <EyeOff /> : <Eye />}
        </button>
      </span>
    </label>
  );
}
export function Auth() {
  const login = route === "login",
    signup = route === "signup",
    verify = route === "verify-email",
    token = params.get("token"),
    reset = route === "resetpassword" && !!token;
  const a = useAction(),
    status = useData(verify ? "/auth/verification/status" : ""),
    [notice, set] = useState(""),
    [canResume, setCanResume] = useState(false);
  async function authenticate(path: string, body: object) {
    setCanResume(false);
    try {
      return await api(path, body);
    } catch (error) {
      // The backend sets a pending verification cookie even if delivery fails.
      if (
        error instanceof ApiError &&
        (error.code === "EMAIL_UNAVAILABLE" ||
          error.code === "OTP_RATE_LIMITED")
      )
        setCanResume(true);
      throw error;
    }
  }
  async function submit(f: FormData) {
    const { email, password, username, repeat, code } = Object.fromEntries(f);
    if ((signup || reset) && repeat !== password)
      throw Error(
        t(
          "كلمتا المرور غير متطابقتين",
          "Passwords do not match",
          "Mots de passe différents",
        ),
      );
    if (login) {
      const r = await authenticate("/auth/login", { email, password });
      location.replace(r.requires_verification ? verificationUrl : afterLogin);
    } else if (signup) {
      const r = await authenticate("/auth/register", {
        email,
        username,
        password,
        language: lang,
      });
      location.assign(r.verification_required ? verificationUrl : "/login");
    } else if (verify) {
      await api("/auth/verification/verify", { code });
      location.replace(afterLogin);
    } else if (reset) {
      await api("/auth/password/reset-confirm", {
        token,
        new_password: password,
      });
      location.replace("/login");
    } else {
      await api("/auth/password/reset-request", { email, language: lang });
      set(
        t(
          "إذا كان البريد مسجلاً، ستصلك رسالة الاستعادة.",
          "Check your inbox if registered.",
          "Consultez votre messagerie.",
        ),
      );
    }
  }
  return (
    <>
      <div className="hero card">
        <section className="pitch dots">
          <div className="tag">
            <ShieldCheck /> RSHQ ·{" "}
            {t("خدمات رقمية", "Digital services", "Services numériques")}
          </div>
          <h1>
            {t(
              "كل منصاتك",
              "All your platforms",
              "Toutes vos plateformes",
              "هەموو پلاتفۆرمەکانت",
            )}
            <br />
            <em>
              {t(
                "في مكان واحد",
                "in one place",
                "au même endroit",
                "لە یەک شوێن",
              )}
            </em>
          </h1>
          <Orbit />
          <a href="/services">
            {t(
              "استكشف الخدمات والأسعار",
              "Explore services and prices",
              "Voir les services et tarifs",
            )}{" "}
            <ArrowUpLeft />
          </a>
        </section>
        <form
          method="post"
          className="stack access"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            a.run(() => submit(f));
          }}
        >
          <div>
            <small>RSHQ / {route.toUpperCase()}</small>
            <h2>
              {login
                ? t(
                    "مرحباً بعودتك",
                    "Welcome back",
                    "Bon retour",
                    "بەخێربێیتەوە",
                  )
                : labels[route]}
            </h2>
          </div>
          {signup && (
            <label>
              {t("اسم المستخدم", "Username", "Identifiant")}
              <input
                required
                name="username"
                minLength={3}
                maxLength={32}
                pattern="[A-Za-z0-9][A-Za-z0-9_.\-]{2,31}"
              />
            </label>
          )}
          {!verify && !reset && (
            <label>
              {t("البريد الإلكتروني", "Email", "E-mail", "ئیمەیڵ")}
              <input
                required
                type="email"
                dir="ltr"
                name="email"
                autoComplete="email"
                placeholder="name@example.com"
              />
            </label>
          )}
          {(login || signup || reset) && (
            <Password
              min={login ? 1 : 12}
              title={t("كلمة المرور", "Password", "Mot de passe", "وشەی نهێنی")}
            />
          )}
          {(signup || reset) && (
            <>
              <small>
                {t(
                  "12 حرفاً على الأقل",
                  "At least 12 characters",
                  "12 caractères minimum",
                )}
              </small>
              <Password
                name="repeat"
                title={t(
                  "تأكيد كلمة المرور",
                  "Confirm password",
                  "Confirmez le mot de passe",
                )}
              />
            </>
          )}
          {signup && (
            <label className="row">
              <input type="checkbox" required />
              {t("أوافق على", "I accept", "J’accepte")}{" "}
              <a href="/termsofuse" target="_blank">
                {labels.termsofuse}
              </a>
            </label>
          )}
          {verify && (
            <>
              <State q={status} />
              {status.data && (
                <small>
                  {t("المحاولات المتبقية", "Attempts left", "Essais restants")}{" "}
                  · {status.data.attempts_remaining}
                  <br />
                  {t("ينتهي الرمز", "Expires", "Expiration")} ·{" "}
                  {date(status.data.expires_at)}
                </small>
              )}
              <label>
                {status.data?.email_masked ||
                  t("رمز التحقق", "Verification code", "Code de vérification")}
                <input
                  required
                  name="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  minLength={8}
                  maxLength={8}
                  pattern="[0-9]{8}"
                  placeholder="00000000"
                />
              </label>
              <button
                type="button"
                disabled={a.busy}
                onClick={() =>
                  a.run(() => api("/auth/verification/resend", {}))
                }
              >
                {t("إعادة إرسال الرمز", "Resend code", "Renvoyer le code")}
              </button>
            </>
          )}
          {login && (
            <a href="/resetpassword">
              {t(
                "نسيت كلمة المرور؟",
                "Forgot password?",
                "Mot de passe oublié ?",
              )}
            </a>
          )}
          <button disabled={a.busy} className="primary">
            {labels[route]} <ArrowUpLeft />
          </button>
          <Feedback a={a} />
          {canResume && <a href={verificationUrl}>{labels["verify-email"]}</a>}
          {notice}
          <div className="row center">
            {login
              ? t("جديد في رشق؟", "New to RSHQ?", "Nouveau sur RSHQ ?")
              : null}
            <a href={login ? "/signup" : "/login"}>
              {login ? labels.signup : labels.login}
            </a>
          </div>
        </form>
      </div>
      {login && <HomeContent />}
    {(login || signup) && <SeoContent />}
    </>
  );
}
