export const params = new URLSearchParams(location.search);
const path = location.pathname
  .replace(/^\/(public-site|authenticated-site)\/foloiq.com/, "")
  .replace(/\.html$/, "")
  .split("/")
  .filter(Boolean);
export const langs = ["ar", "en", "fr", "ku"];
const prefix = langs.includes(path[0]) ? path.shift() : null;
// Public URLs have deterministic content, independent of a previous visitor's preference.
const publicRoutes = ["login", "signup", "services", "aboutus", "faq", "api", "blog", "termsofuse", "example", "client-reviews", "updates", "ios", "gift", "cards", "profit", "child-panel"];
const saved = localStorage.getItem("language");
export const lang = prefix || (publicRoutes.includes(path[0]) ? "ar" : saved && langs.includes(saved) ? saved : "ar");
if (prefix) localStorage.setItem("language", prefix);
document.documentElement.lang = lang;
document.documentElement.dir = ["ar", "ku"].includes(lang) ? "rtl" : "ltr";
export const t = (ar: string, en: string, fr: string, ku?: string) =>
  lang === "ar" ? ar : lang === "fr" ? fr : lang === "ku" ? ku || en : en;
export const copyright = t(
  "جميع الحقوق محفوظة لـ RSHQ",
  "All rights reserved to RSHQ",
  "Tous droits réservés à RSHQ",
  "هەموو مافەکان بۆ RSHQ پارێزراون",
);
const aliases: Record<string, string> = {
  "add-funds": "addfunds",
  wallet: "addfunds",
  settings: "account",
  profile: "account",
  help: "faq",
  "profit.mobile-preview": "profit",
  terms: "termsofuse",
  platforms: "services",
  categories: "services",
  index: "dashboard",
  indexce51: "support",
  tickets: "support",
  order: "orders",
  ence51: "login",
};
export const route =
  (path.length === 0 ? "dashboard" : undefined) ||
  aliases[path[0]] ||
  path[0]
    ?.replace(/^blog[0-9a-f]{4}$/, "blog")
    .replace(/^index[0-9a-f]{4}$/, "login") ||
  "login";
export const slug = path[1] === "index" ? "" : path[1] || "";
export const labels: Record<string, string> = {
  dashboard: t("طلب جديد", "New order", "Commander", "داواکاری نوێ"),
  orders: t("سجل الطلبات", "Order history", "Commandes", "داواکارییەکان"),
  addfunds: t("شحن الرصيد", "Add funds", "Recharger", "زیادکردنی باڵانس"),
  services: t("الخدمات", "Services", "Services", "خزمەتگوزاری"),
  "child-panel": t("إنشاء متجرك", "Child panel", "Créer une boutique"),
  affiliates: t("التسويق بالعمولة", "Affiliates", "Affiliation"),
  support: t("الدعم الفني", "Support", "Assistance", "پشتگیری"),
  "account-level": t("مستوى الحساب", "Account level", "Niveau du compte"),
  "client-reviews": t("آراء العملاء", "Reviews", "Avis clients"),
  api: "API",
  updates: t("تحديثات الخدمات", "Service updates", "Mises à jour"),
  massorder: t("طلبات جماعية", "Bulk orders", "Commande groupée"),
  gift: t("الهدايا", "Gifts", "Cadeaux"),
  ios: t("تطبيق الآيفون", "iOS app", "Application iOS"),
  aboutus: t("من نحن", "About us", "À propos"),
  termsofuse: t("شروط الاستخدام", "Terms of use", "Conditions"),
  blog: t("المدونة", "Blog", "Blog"),
  notifications: t("الإشعارات", "Notifications", "Notifications"),
  profit: t("عجلة الحظ", "Lucky wheel", "Roue de la chance"),
  cards: t("متجر البطاقات", "Card store", "Cartes"),
  withdraw: t("سحب الأرباح", "Withdraw", "Retrait"),
  account: t("إعدادات الحساب", "Account", "Mon compte", "هەژمار"),
  transactions: t("حركات الرصيد", "Transactions", "Transactions"),
  faq: t("الأسئلة الشائعة", "FAQ", "FAQ"),
  assistant: t("مساعد رشق","RSHQ assistant","Assistant RSHQ","یاریدەدەری RSHQ"),
  login: t("تسجيل الدخول", "Sign in", "Connexion", "چوونەژوورەوە"),
  signup: t("إنشاء حساب", "Sign up", "Inscription", "دروستکردنی هەژمار"),
  resetpassword: t(
    "استعادة كلمة المرور",
    "Reset password",
    "Réinitialiser le mot de passe",
  ),
  "verify-email": t(
    "تأكيد البريد الإلكتروني",
    "Verify email",
    "Vérifier votre e-mail",
  ),
  logout: t("تسجيل الخروج", "Sign out", "Déconnexion"),
  example: t("أمثلة برمجية", "Server examples", "Exemples serveur"),
};
export const search = t("بحث", "Search", "Rechercher", "گەڕان"),
  save = t("حفظ", "Save", "Enregistrer"),
  confirmText = t("تأكيد", "Confirm", "Confirmer"),
  empty = t("لا توجد نتائج", "No results", "Aucun résultat"),
  back = t("رجوع", "Back", "Retour");
