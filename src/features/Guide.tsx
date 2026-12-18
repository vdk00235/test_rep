import { Globe2, ChevronDown } from "lucide-react";
import "../styles/order-guide.css";
import { route, t } from "../i18n";
export function Guide() {
  return (
    <details className="card order-guide" open={route === "dashboard"}>
      <summary>
        {t(
          "معلومات مهمة قبل الطلب",
          "Important before you order",
          "Avant de commander",
          "زانیاریی گرنگ پێش داواکردن",
        )}
        <ChevronDown aria-hidden="true" />
      </summary>
      <div className="guide-notes">
        <p className="guide-public">
          <Globe2 aria-hidden="true" />
          {t(
            "يجب أن يكون الحساب عامًا.",
            "Your account must be public.",
            "Votre compte doit être public.",
            "دەبێت هەژمارەکەت گشتی بێت.",
          )}
        </p>
        <p className="guide-guarantee">
          <svg
            viewBox="0 0 60 60"
            aria-hidden="true"
            fill="none"
            stroke="#34441c"
            strokeWidth="1.6"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <path d="M5 22Q5 53 30 55Q55 53 55 22Z" fill="#f7ffe6" />
            <path
              d="M9 27Q13 51 36 53Q12 57 7 26"
              fill="#d8ebac"
              stroke="none"
            />
            <ellipse cx="30" cy="22" rx="25" ry="8" fill="#fffef0" />
            <ellipse
              cx="30"
              cy="23"
              rx="21"
              ry="5"
              fill="#9bcf3c"
              stroke="none"
            />
            <path
              d="M31 22Q19 20 18 7Q31 10 32 19Q38 6 55 3Q49 22 31 22Z"
              fill="#c5e752"
            />
            <path d="M32 22Q40 16 48 10" stroke="#73951b" />
            <path d="M16 37q4-5 8 0m12 0q4-5 8 0" strokeWidth="2.6" />
            <path d="M24 41Q30 44 36 41Q30 51 24 41Z" fill="#34441c" />
          </svg>
          <strong>
            {t(
              "خدمات دون ضمان لا تشمل أي تعويض أو استرداد للمبلغ المدفوع",
              "Services without a guarantee are not eligible for compensation or a refund.",
              "Les services sans garantie ne donnent lieu à aucune compensation ni à aucun remboursement.",
              "بۆ خزمەتگوزارییە بێ گەرەنتییەکان هیچ قەرەبوو یان گەڕاندنەوەی پارە نییە.",
            )}
          </strong>
        </p>
      </div>
      <dl>
        {[
          [
            t("متابعون", "Followers", "Abonnés"),
            t(
              "رابط الحساب أو اسم المستخدم",
              "Account link or username",
              "Lien du compte ou identifiant",
            ),
          ],
          [
            t("إعجابات", "Likes", "Mentions J’aime"),
            t("رابط المنشور", "Post link", "Lien de publication"),
          ],
          [
            t("مشاهدات القصة", "Story views", "Vues de story"),
            t("اسم المستخدم", "Username", "Identifiant"),
          ],
          [
            t("مشاهدات الفيديو", "Video views", "Vues de vidéo"),
            t("رابط الفيديو", "Video link", "Lien vidéo"),
          ],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
