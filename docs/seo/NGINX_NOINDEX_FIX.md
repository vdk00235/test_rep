# إصلاح noindex في Nginx

فحص الموقع المنشور أكد أن /ar/login ونسخ اللغات وبقية الصفحات العامة ترجع HTML العام الفارغ مع noindex، رغم أن /ar/login/index.html يرجع HTML الصحيح مع index ومحتوى الصفحة. React يزيل noindex لاحقاً، وهذا لا يعالج استجابة الزحف الأولية. ملفات البناء منشورة؛ المشكلة في توجيه Nginx إلى SPA fallback.

الحل الجاهز: deployment/nginx-public-routes.conf، يُولد عند npm run build من قائمة صفحات SEO نفسها. يقدم 39 مساراً عاماً من ملفاتها الحقيقية، ويطبع البدائل بتحويل 308 مع حفظ الاستعلامات. تبقى الاستعلامات noindex عبر HTTP. لا يغير / أو الحسابات أو API.

## التطبيق على السيرفر
1. خذ نسخة احتياطية من إعداد Nginx الحالي. تأكد أن root داخل server الخاص بـ rshqiq.com يشير إلى مجلد dist المنشور فعلياً.
2. ارفع deployment/nginx-public-routes.conf إلى /etc/nginx/snippets/rshq-public-routes.conf (خارج المجلد العام).
3. داخل server الخاص بـ HTTPS أضف:

```nginx
include /etc/nginx/snippets/rshq-public-routes.conf;
```

4. اترك قواعد API والحسابات والحماية والترويسات كما هي. القواعد exact للصفحات العامة تسبق location / تلقائياً. إذا كان هناك rewrite عام على مستوى server يوجه كل شيء إلى /index.html، انقله إلى fallback الخاص بـ location /؛ وإلا سيسبق اختيار location. لا تكرر location exact موجوداً: استبدل قاعدته أو أزل التكرار أولاً. راجع الترويسات الموروثة لأن add_header داخل location يؤثر على وراثتها في إصدارات Nginx القديمة؛ أبقِ ترويسات الأمان المطلوبة في المقطع أو أعد استخدام include الأمان الحالي.
5. نفذ sudo nginx -t ثم sudo systemctl reload nginx فقط إذا نجح فحص الصياغة. لا حاجة لإعادة تشغيل Backend.
6. امسح كاش Cloudflare للروابط العامة المتأثرة إن بقي الرد القديم. اختبر /ar/login و/fr/login و/en/login والنسخ الثلاث لـ signup قبل وبعد JavaScript. يجب أن يكون HTML الأولي غير فارغ وrobots=index، بلا X-Robots-Tag:noindex على الرابط النظيف.
7. أعد Test Live URL في Search Console ثم Request Indexing. لا تطلب فهرسة روابط الاستعلام أو الحسابات.

لا صلاحية اتصال بالسيرفر متاحة في هذه الجلسة؛ لم يطبّق هذا الملف على الإنتاج. لا يوجد Nginx محلي، وDocker daemon غير متاح؛ يلزم nginx -t على السيرفر قبل reload. الملف المولد لا يستبدل إعداد الخادم الكامل.
