import { Quote, MessageSquarePlus } from "lucide-react";
import { t } from "../i18n";

const stories = [
  [
    "ليان ناصر",
    "Layan Nasser",
    "Layan",
    t(
      "مصممة مجوهرات · عمّان",
      "Jewellery designer · Amman",
      "Créatrice · Amman",
    ),
    t(
      "أصوّر كل قطعة بنفسي. قبل ما أطلب، أحب أشوف تكلفة الكمية وأعرف كم يبقى معي لتصوير المجموعة الجاية.",
      "I photograph every piece myself. Seeing the cost first helps me budget for my next shoot.",
      "Je photographie chaque bijou. Voir le coût avant de commander m’aide à prévoir la prochaine séance.",
    ),
  ],
  [
    "حيدر كريم",
    "Haider Karim",
    "Haider",
    t(
      "محرر رياضي · بغداد",
      "Sports editor · Baghdad",
      "Journaliste sportif · Bagdad",
    ),
    t(
      "ليلة المباراة عندي أكثر من رابط. أرجع لسجل الطلبات وأبحث برقم الطلب حتى ما أخلط بين ملخّص الشوط الأول وأهداف اللقاء.",
      "On match nights I use order numbers to tell the half-time recap from the highlights.",
      "Les soirs de match, le numéro de commande distingue le résumé de la mi-temps des temps forts.",
    ),
  ],
  [
    "ريم حمد",
    "Reem Hamad",
    "Reem",
    t("صاحبة مخبز · الكويت", "Baker · Kuwait", "Boulangère · Koweït"),
    t(
      "كل خميس أنزل قائمة جديدة من المخبوزات. مرتين انتبهت وقت المراجعة إني حاطة رابط الأسبوع اللي طاف!",
      "I post a new menu every Thursday. Twice, the review step helped me catch last week’s link!",
      "Chaque jeudi, je publie un nouveau menu. Deux fois, la vérification m’a permis de corriger le lien de la semaine précédente !",
    ),
  ],
  [
    "سليم مراد",
    "Salim Murad",
    "Salim",
    t(
      "منتج بودكاست · بيروت",
      "Podcast producer · Beirut",
      "Producteur de podcast · Beyrouth",
    ),
    t(
      "بشتغل على الحلقات بالليل. الوضع الداكن مريح، وبحب إنّي فيني شوف الطلبات المفتوحة لحالها.",
      "I edit late at night. I like dark mode and being able to filter down to just the open orders.",
      "Je monte mes épisodes la nuit. J’aime le mode sombre et le filtre des commandes en cours.",
    ),
  ],
  [
    "مها زيدان",
    "Maha Zidan",
    "Maha",
    t(
      "مدرّبة تصوير · القاهرة",
      "Photography tutor · Cairo",
      "Formatrice photo · Le Caire",
    ),
    t(
      "كنت محتارة بين خدمتين بنفس الاسم تقريباً. اللي فرّق معايا هو الحد الأدنى، لأنّي ببدأ بتجربة صغيرة لكل ورشة.",
      "Two services looked similar. The minimum quantity made the difference because I start small for each workshop.",
      "Deux services semblaient similaires. La quantité minimale a guidé mon choix pour chaque atelier.",
    ),
  ],
  [
    "فهد منصور",
    "Fahad Mansour",
    "Fahad",
    t(
      "مدير حسابات · جدّة",
      "Account manager · Jeddah",
      "Gestionnaire de comptes · Djeddah",
    ),
    t(
      "آخر الشهر أطابق مصاريف كل حملة مع سجل الرصيد. أتمنى أقدر أضيف اسم الحملة جنب كل طلب.",
      "I check campaign expenses against my wallet history every month. I’d love to add campaign names to orders.",
      "Je rapproche mes dépenses de l’historique du solde chaque mois. J’aimerais nommer les campagnes dans les commandes.",
    ),
  ],
];
export function Reviews({ archive }: { archive: string[][] }) {
  return (
    <div className="stack voices">
      <section className="card dots row spread">
        <div>
          <h2>
            {t(
              "كيف تستخدم رشق؟",
              "How do you use RSHQ?",
              "Comment utilisez-vous RSHQ ?",
            )}
          </h2>
          <small>
            {t(
              "شارك تجربتك مع فريق الدعم لإضافتها هنا.",
              "Send your story to support for publication.",
              "Partagez votre expérience avec notre équipe.",
            )}
          </small>
        </div>
        <a className="primary" href="/support">
          <MessageSquarePlus />
          {t("شارك تجربتك", "Share your story", "Donner mon avis")}
        </a>
      </section>
      <div>
        <h3>
          {t("قصص توضيحية", "Illustrative stories", "Exemples illustratifs")}
        </h3>
        <small>
          {t(
            "الأسماء والصور والنصوص التالية تمثيلية وليست شهادات موثّقة.",
            "Fictional profiles and examples, not verified testimonials.",
            "Profils fictifs et exemples non vérifiés.",
          )}
        </small>
      </div>
      <div className="voice-grid">
        {stories.map(([ar, en, seed, role, quote], i) => (
          <article className="card" key={seed}>
            <div className="row">
              <span className="portrait">
                {ar[0]}
                <img
                  alt=""
                  referrerPolicy="no-referrer"
                  src={
                    "https://api.dicebear.com/9.x/personas/svg?hairColor=352824&seed=" +
                    seed +
                    "&hair=" +
                    [
                      "long",
                      "shortCombover",
                      "curlyBun",
                      "fade",
                      "bobCut",
                      "buzzcut",
                    ][i] +
                    "&facialHairProbability=" +
                    (i % 2 ? 80 : 0)
                  }
                  onError={(e) => (e.currentTarget.hidden = true)}
                />
              </span>
              <div>
                <b>{t(ar, en, en)}</b>
                <small>{role}</small>
              </div>
              <Quote />
            </div>
            <blockquote>{quote}</blockquote>
          </article>
        ))}
      </div>
      <small dir="ltr">
        <a href="https://www.dicebear.com/styles/personas/">
          Personas by Draftbit via DiceBear
        </a>{" "}
        · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
      </small>
      <details className="card">
        <summary>
          {t(
            "آراء العملاء من أرشيف رشق",
            "Archived RSHQ reviews",
            "Avis archivés",
          )}
        </summary>
        <div className="voice-grid" dir="rtl">
          {archive.slice(2).map(([, line]) => {
            const words = line.split(" ");
            return (
              <article key={line} className="spec">
                <b>{words.slice(0, 2).join(" ")}</b>
                <p>{words.slice(2).join(" ")}</p>
              </article>
            );
          })}
        </div>
      </details>
    </div>
  );
}
