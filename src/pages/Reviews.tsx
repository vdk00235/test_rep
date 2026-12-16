import { Quote, MessageSquarePlus } from "lucide-react";
import { t } from "../i18n";
import { archivedReviews } from "../data/reviews";
import "../styles/review-portraits.css";

export function Reviews({ archive }: { archive: string[][] }) {
  const reviews = archivedReviews(archive);
  return (
    <div className="stack voices">
      <section className="card dots row spread">
        <div>
          <h2>{t("كيف تستخدم رشق؟", "How do you use RSHQ?", "Comment utilisez-vous RSHQ ?")}</h2>
          <small>{t("شارك تجربتك مع فريق الدعم لإضافتها هنا.", "Send your story to support for publication.", "Partagez votre expérience avec notre équipe.")}</small>
        </div>
        <a className="primary" href="/support">
          <MessageSquarePlus />
          {t("شارك تجربتك", "Share your story", "Donner mon avis")}
        </a>
      </section>

      <div>
        <h3>{t("آراء من أرشيف رشق", "Reviews from the RSHQ archive", "Avis des archives RSHQ")}</h3>
        <small>{t("النصوص من الأرشيف، والصور توضيحية وليست صور أصحاب الآراء.", "Original archived text. Photos illustrate the section and do not show the reviewers.", "Textes archivés. Les photos sont illustratives et ne représentent pas les auteurs.")}</small>
      </div>

      <div className="voice-grid" dir="rtl">
        {reviews.slice(0, 6).map((review) => (
          <article className="card archive-review" key={review.name}>
            <div className="archive-review-head">
              <img
                className="archive-review-avatar"
                src={review.image}
                alt=""
                loading="lazy"
              />
              <div className="archive-review-meta">
                <b>{review.name}</b>
                <small>{t("من أرشيف آراء العملاء", "From the customer archive", "Des archives clients")}</small>
              </div>
              <Quote aria-hidden="true" className="archive-review-quote" />
            </div>
            <blockquote>{review.quote}</blockquote>
          </article>
        ))}
      </div>

      {reviews.length > 6 && (
        <details className="card">
          <summary>{t("المزيد من آراء الأرشيف", "More archived reviews", "Autres avis archivés")}</summary>
          <div className="voice-grid" dir="rtl">
            {reviews.slice(6).map((review) => (
              <article key={review.name} className="spec archive-review-more">
                <img
                  className="archive-review-avatar small"
                  src={review.image}
                  alt=""
                  loading="lazy"
                />
                <div>
                  <b>{review.name}</b>
                  <p>{review.quote}</p>
                </div>
              </article>
            ))}
          </div>
        </details>
      )}

      <small>
        <a href="https://unsplash.com/license">
          {t("الصور التوضيحية: Unsplash", "Illustrative photos: Unsplash", "Photos d’illustration : Unsplash")}
        </a>
      </small>
    </div>
  );
}