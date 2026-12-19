import { t } from "../i18n";
const names: Record<string, string> = {
  status: t("الحالة", "Status", "État"),
  name: t("الاسم", "Name", "Nom"),
  active: t("نشط", "Active", "Actif"),
  prefix: t("بادئة المفتاح", "Key prefix", "Préfixe"),
  created_at: t("تاريخ الإنشاء", "Created", "Création"),
  updated_at: t("آخر تحديث", "Updated", "Mise à jour"),
  last_used_at: t("آخر استخدام", "Last used", "Dernière utilisation"),
  customer_charge: t("التكلفة", "Cost", "Coût"),
  quantity: t("الكمية", "Quantity", "Quantité"),
  service_name: t("الخدمة", "Service", "Service"),
  service_id: t("رقم الخدمة", "Service ID", "Identifiant du service"),
  order_id: t("رقم الطلب", "Order ID", "Commande"),
  amount: t("المبلغ", "Amount", "Montant"),
  currency: t("العملة", "Currency", "Devise"),
  method: t("الطريقة", "Method", "Méthode"),
  reason: t("السبب", "Reason", "Motif"),
  from: t("المرسل", "Sender", "Expéditeur"),
  to: t("المستلم", "Receiver", "Destinataire"),
  category: t("القسم", "Category", "Catégorie"),
  available: t("المتاح", "Available", "Disponible"),
  withdrawn: t("المسحوب", "Withdrawn", "Retiré"),
  pending: t("قيد الانتظار", "Pending", "En attente"),
  total_earned: t("إجمالي الأرباح", "Total earned", "Gains cumulés"),
  commission_percent: t("نسبة العمولة %", "Commission %", "Commission %"),
  withdrawal_minimum: t(
    "الحد الأدنى للسحب",
    "Minimum withdrawal",
    "Retrait minimum",
  ),
  unique_visits: t("الزوار الفريدون", "Unique visitors", "Visiteurs uniques"),
  total_clicks: t("النقرات", "Clicks", "Clics"),
  signups: t("التسجيلات", "Sign-ups", "Inscriptions"),
  paid_referrals: t(
    "الإحالات المدفوعة",
    "Paid referrals",
    "Parrainages payants",
  ),
  username: t("اسم المستخدم", "Username", "Identifiant"),
  min_quantity: t("الحد الأدنى", "Minimum", "Minimum"),
  max_quantity: t("الحد الأقصى", "Maximum", "Maximum"),
  line: t("السطر", "Line", "Ligne"),
  valid: t("صالح", "Valid", "Valide"),
  message: t("الرسالة", "Message", "Message"),
  threshold: t("الحد المطلوب", "Threshold", "Seuil"),
  api_enabled: t("واجهة API مفعّلة", "API enabled", "API active"),
  active_key_count: t("المفاتيح النشطة", "Active keys", "Clés actives"),
  max_active_keys: t("الحد الأقصى للمفاتيح", "Key limit", "Limite de clés"),
  requests_per_minute: t(
    "الطلبات في الدقيقة",
    "Requests per minute",
    "Requêtes par minute",
  ),
  logged_requests: t(
    "الطلبات المسجلة",
    "Logged requests",
    "Requêtes enregistrées",
  ),
};
export const fieldName = (key: string) =>
  Object.hasOwn(names, key) ? names[key] : key.replaceAll("_", " ");
export const fieldValue = (key: string, value: unknown) =>
  (key === "status" || key === "order_status") && value === "submission_unknown"
    ? t("تعذّر تأكيد إرسال الطلب", "Submission unconfirmed", "Envoi non confirmé", "ناردنی داواکاری پشتڕاست نەکراوەتەوە")
    : (key === "status" || key === "order_status") && value === "failed"
    ? t("فشل التنفيذ", "Failed", "Échec", "شکستی هێنا")
    : typeof value === "boolean"
    ? value
      ? t("نعم", "Yes", "Oui")
      : t("لا", "No", "Non")
    : key.endsWith("_at") &&
        typeof value === "string" &&
        !isNaN(Date.parse(value))
      ? new Date(value).toLocaleString(document.documentElement.lang)
      : String(value);
