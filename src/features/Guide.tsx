import { t } from "../i18n";
export function Guide() {
  return (
    <details className="card">
      <summary>
        {t(
          "معلومات مهمة قبل الطلب",
          "Important before you order",
          "Avant de commander",
        )}
      </summary>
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
      <p>
        {t(
          "يجب أن يكون الحساب عاماً. لا تعويض أو استرداد للخدمات دون ضمان.",
          "Use a public account. Services without a guarantee have no refill or refund.",
          "Le compte doit être public. Aucun remplacement ou remboursement pour les services sans garantie.",
        )}
      </p>
    </details>
  );
}
