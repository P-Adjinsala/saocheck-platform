<div align="center">

<img src="docs/assets/ar/banner.svg" alt="SaoCheck — التحقق من المعلومات بمساعدة الذكاء الاصطناعي، تحت إشراف تحريري بشري" width="100%">

<br>

<a href="README.md"><img src="https://img.shields.io/badge/FR-Fran%C3%A7ais-4b5563?style=for-the-badge&labelColor=374151" alt="Français"></a>
<a href="README.en.md"><img src="https://img.shields.io/badge/EN-English-4b5563?style=for-the-badge&labelColor=374151" alt="English"></a>
<a href="README.ar.md"><img src="https://img.shields.io/badge/AR-%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-af101a?style=for-the-badge&labelColor=7f0d14" alt="العربية"></a>

<br><br>

[![Demo](https://img.shields.io/badge/demo-online-af101a?style=flat-square&labelColor=1f2937)](https://saocheck-demo.netlify.app)
[![Frontend](https://img.shields.io/badge/frontend-React%20%C2%B7%20TypeScript%20%C2%B7%20Tailwind-4b5563?style=flat-square&labelColor=1f2937)](#التقنيات-المستخدمة)
[![Backend](https://img.shields.io/badge/backend-FastAPI%20%C2%B7%20PostgreSQL-4b5563?style=flat-square&labelColor=1f2937)](#التقنيات-المستخدمة)
[![AI](https://img.shields.io/badge/AI-CamemBERT%20%C2%B7%20scikit--learn-4b5563?style=flat-square&labelColor=1f2937)](#التحليل-الآلي)
[![Tests](https://img.shields.io/badge/tests-126%20passing-3f8f5a?style=flat-square&labelColor=1f2937)](#الجودة-والاختبارات)
[![Languages](https://img.shields.io/badge/languages-FR%20%C2%B7%20EN%20%C2%B7%20AR-4b5563?style=flat-square&labelColor=1f2937)](#الوظائف)

</div>

<div dir="rtl">

**[العرض التجريبي](https://saocheck-demo.netlify.app)** · **[نظرة عامة](#نظرة-عامة)** · **[الوظائف](#الوظائف)** · **[الرصد](#الرصد-الآلي)** · **[التحليل الآلي](#التحليل-الآلي)** · **[البدء](#البدء-السريع)** · **[خارطة الطريق](#خارطة-الطريق)**

---

## نظرة عامة

**SaoCheck** هي منصة تدقيق المعلومات التابعة لـ [SaoCheck](https://saocheck.org)، وهي مبادرة من **WenakLabs**، طُوِّرت في إطار **زمالة الذكاء الاصطناعي من أجل الخير (AI for Good Fellowship) لدى Code for Africa** (مشروع SaoCheck AI). تساعد المنصة غرف الأخبار في تشاد ومنطقة الساحل على رصد المعلومات المضلِّلة وترتيب أولوياتها والتحقق منها، ثم نشر نتائج التحقق.

تجمع المنصة بين **بوابة عامة** (التحققات، التربية الإعلامية، الأنشطة) و**لوحة تحكم** للفريق: رصد آلي للصحافة ولصفحات فيسبوك، وتحقيقات، ومسار تحريري، وتحليل آلي. يعثر الذكاء الاصطناعي على الشائعات التي سبق التحقق منها ويقترح نوع التلاعب والموضوع؛ **أما الحكم فيبقى دائمًا قرارًا بشريًا**.

**العرض التجريبي: [saocheck-demo.netlify.app](https://saocheck-demo.netlify.app)** (البوابة العامة؛ لوحة التحكم مخصّصة لحسابات الفريق). الواجهة متاحة بالفرنسية والإنجليزية والعربية.

</div>

<p align="center">
  <img src="docs/assets/ar/stats.svg" alt="65 شاشة، 110 عمليات API، 27 جدولًا، 126 اختبارًا آليًا، 450 ادعاءً مرجعيًا، 3 لغات" width="100%">
</p>

<div dir="rtl">

> [!IMPORTANT]
> **المنصة متاحة على الإنترنت في نسخة تجريبية** منذ نوفمبر 2026: الموقع على Netlify، وواجهة البرمجة (API) على Render، وقاعدة بيانات PostgreSQL على Neon. يعمل الرصد كل ساعة: حتى 14 ديسمبر 2026، جُمع **1683 محتوى** خلال 30 يومًا، ويُتابَع **21 مصدرًا**، منها **15 مصدرًا موصولًا**: 5 موجزات RSS لمواقع إخبارية، و10 من أصل 16 صفحة فيسبوك لوسائل إعلام تشادية تُقرأ عبر موجزات RSS. الخطوات التالية: تجربة ميدانية مع غرفة التحرير، وشبكات تواصل أخرى، وإثراء بيانات التدريب.

---

## لقطات الشاشة

</div>

<table>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/portail-accueil.jpg" alt="الصفحة الرئيسية للبوابة العامة"><br><sub><b>البوابة العامة</b> · الصفحة الرئيسية</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/analyse-ia.jpg" alt="التحليل الآلي لشائعة"><br><sub><b>التحقيقات</b> · التحليل الآلي والتحققات المشابهة</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/tableau-de-bord.jpg" alt="لوحة تحكم الفريق"><br><sub><b>لوحة التحكم</b> · المحتوى المُجمَّع، الإشارات، التنبيهات، يقين الذكاء الاصطناعي</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/veille.jpg" alt="الرصد مع شارات سبق التحقق منه"><br><sub><b>الرصد</b> · أحدث الإشارات، درجة الخطورة، شارة «سبق التحقق منه؟»، الكلمات المفتاحية</sub></td>
  </tr>
</table>

<details>
<summary><b>شاشات أخرى</b> (المصادر، دورات التربية الإعلامية والشهادة، التحققات العامة، المنشورات، إعدادات الذكاء الاصطناعي)</summary>
<br>
<table>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/portail-verifications.jpg" alt="قائمة التحققات العامة"><br><sub><b>التحققات</b> · البحث والتصفية حسب الحكم والموضوع والتاريخ</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/publications.jpg" alt="إدارة المنشورات"><br><sub><b>المنشورات</b> · مسودة أو نشر مباشر، 4 أنواع من المحتوى</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/sources.jpg" alt="مصادر الرصد بألوان منصاتها"><br><sub><b>المصادر</b> · الصحافة (RSS) وصفحات فيسبوك المقروءة عبر موجزات RSS</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/education.jpg" alt="فضاء التربية الإعلامية"><br><sub><b>التربية الإعلامية</b> · 8 مسارات تكوينية</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/cours-emi.jpg" alt="تقديم مسار تكويني في التربية الإعلامية"><br><sub><b>دورة التربية الإعلامية</b> · البطاقة التربوية، الأهداف، البرنامج، اختبار مُقيَّم</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/attestation.jpg" alt="شهادة إتمام التكوين بصيغة PDF"><br><sub><b>الشهادة</b> · ملف PDF يُنشأ في المتصفح بعد الاختبار</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/administration-ia.jpg" alt="إعدادات الذكاء الاصطناعي في الإدارة"><br><sub><b>الإدارة</b> · حالة النماذج وإعدادات الذكاء الاصطناعي</sub></td>
    <td width="50%"></td>
  </tr>
</table>
<sub dir="rtl">لقطات من الواجهة الفرنسية. لوحة التحكم: النسخة التجريبية على الإنترنت، 14 ديسمبر 2026. المنشورات والتربية الإعلامية والدورة والشهادة: 14 ديسمبر 2026؛ الشاشات الأخرى: 8 ديسمبر 2026. اللقطات المحلية على قاعدة بيانات تجريبية: مقالات SaoCheck المنشورة، والقاعدة المرجعية المكوّنة من 450 ادعاءً، وإشارات وأرقام تجريبية، والتحليل في وضع «المقارنة المعجمية» (دون تنزيل CamemBERT).</sub>
</details>

<div dir="rtl">

---

## الوظائف

| الوحدة | ما تقوم به المنصة | الحالة |
| --- | --- | :---: |
| **البوابة العامة** | التحققات مع البحث والتصفية، صفحة مفصّلة لكل تحقق، التصحيحات العلنية، الأنشطة، الشركاء، بيانات ClaimReview المنظَّمة، صفحة 404 حقيقية، معاينة الروابط (Open Graph)، خريطة الموقع | ✅ |
| **التربية الإعلامية** | 8 مسارات تكوينية (بطاقة تربوية، أهداف، وحدات ودروس، دراسات حالة، اختبار مُقيَّم مع شهادة PDF، تقييم تطبيقي، دليل المكوّن)، مع حفظ التقدّم على الجهاز، بالفرنسية والإنجليزية والعربية | ✅ |
| **استمارات الجمهور** | إرسال معلومة (مع ملفات)، الإبلاغ عن خطأ، اقتراح موضوع، التواصل، النشرة الإخبارية | ✅ |
| **الحسابات والأدوار** | مدقّق معلومات، محرّر، رئيس تحرير، مدير؛ تسجيل يخضع للموافقة، ودعوة عبر رابط | ✅ |
| **لوحة التحكم** | مؤشرات على 24 ساعة أو 7 أيام أو 30 يومًا: المحتوى المُجمَّع، الإشارات المطلوب التحقق منها، التنبيهات، يقين الذكاء الاصطناعي، أحدث التقارير | ✅ |
| **الرصد** | الإشارات، مستويات الخطورة، الكلمات المفتاحية المرصودة، التصدير بصيغة CSV، التوزيع حسب المنصة، شارة «سبق التحقق منه؟» | ✅ |
| **الجمع الآلي** | موجزات RSS للصحافة الإلكترونية وصفحات فيسبوك المقروءة عبر موجزات RSS (rss.app)، كل ساعة | ✅ |
| **التحقيقات** | تحليل نص أو رابط أو تسجيل صوتي أو وثيقة أو شبكة حسابات؛ سجلّ التحليلات | ✅ |
| **المسار التحريري** | مسودة ← نشر مباشر من كاتب المحتوى (دون سلسلة مصادقة)؛ زر «نشر» لا يُفعَّل إلا عند اكتمال المحتوى؛ سحب مع ملاحظة، سجلّ التصحيحات | ✅ |
| **المنشورات** | اختيار النوع عند الإنشاء (تحقق بنص حر، مقال، دورة تربية إعلامية، تقرير)؛ صور، جداول، رسوم بيانية، فيديوهات، صورة بارزة؛ وثائق PDF وWord قابلة للتحميل للتقارير والدورات | ✅ |
| **صندوق الوارد** | معالجة رسائل الجمهور، وتحويل معلومة مُرسَلة إلى إشارة | ✅ |
| **المصادر** | ربط حسابات الرصد، موجز RSS مرتبط بصفحة فيسبوك، اختبار الاتصال، الجمع عند الطلب، رموز وصول مشفّرة | ✅ |
| **الإعدادات** | الملف الشخصي، الصورة، اللغة، الإشعارات، كلمة المرور | ✅ |
| **التحققات المشابهة** | العثور على الشائعات التي سبق التحقق منها حسب المعنى (CamemBERT) | ✅ |
| **النوع والموضوع** | 7 أنواع من التلاعب والموضوعات الرسمية، تُعرض بوصفها مؤشرات | 🧪 |
| **الحكم المقترح** | لا يُفعَّل إلا عند تجاوز عتبات الموثوقية، وبموافقة الإدارة | 🔒 |
| **شبكات أخرى** | X وTelegram وWhatsApp وTikTok: الربط بواجهة الاستقبال الجاهزة (`POST /contents/batch`) | 🗓️ |
| **الاستضافة** | عرض تجريبي على الإنترنت (Netlify، Render، Neon، HTTPS) ✅؛ الاستضافة النهائية والنسخ الاحتياطي والبريد الإلكتروني 🗓️ | 🚧 |

<sub>✅ قيد التشغيل · 🚧 منجز جزئيًا · 🧪 مؤشر، موثوقيته في تحسّن · 🔒 معطَّل عن قصد · 🗓️ مخطَّط له</sub>

---

## البنية

</div>

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ffffff', 'primaryBorderColor': '#9ca3af', 'primaryTextColor': '#1f2937', 'lineColor': '#9ca3af', 'clusterBkg': '#f9fafb', 'clusterBorder': '#e5e7eb'}}}%%
flowchart TB
    PUB(["‫الجمهور‬"]) --> PORTAL
    TEAM(["‫الفريق التحريري‬<br/>‫والإدارة‬"]) --> DASH
    FEEDS(["‫الصحافة الإلكترونية عبر RSS‬<br/>‫صفحات فيسبوك عبر rss.app‬"]) -- "‫جمع كل ساعة‬<br/>GitHub Actions" --> API

    subgraph FRONT["‫الواجهة · React + TypeScript‬"]
        direction LR
        PORTAL["‫البوابة العامة‬<br/>‫28 صفحة · FR / EN / AR‬"]
        DASH["‫لوحة التحكم‬<br/>‫28 شاشة‬"]
    end

    PORTAL -- "REST /api/v1" --> API
    DASH -- "REST /api/v1 · JWT" --> API

    API["‫FastAPI · 110 عمليات‬<br/>‫الحسابات والأدوار · الرصد والجمع · التحقيقات‬<br/>‫المسار التحريري · استمارات الجمهور‬"]

    subgraph IA["‫محرّك التحليل‬"]
        direction LR
        ENC["‫المُرمِّز‬<br/>sentence-CamemBERT"] --> IDX["‫فهرس‬<br/>‫التشابه‬"]
        ENC --> CLF["‫المصنِّفات‬<br/>scikit-learn"]
    end

    API -- "‫تحليل ادعاء‬" --> ENC
    API --> DB[("‫PostgreSQL · 27 جدولًا‬")]
    API --> FILES[("‫الملفات المُرسَلة‬")]
    IDX -. "‫متجهات‬" .-> DB

    classDef accent fill:#af101a,stroke:#af101a,color:#ffffff
    classDef dark fill:#1f2937,stroke:#1f2937,color:#ffffff
    class API accent
    class DB,FILES dark
```

<div dir="rtl">

<sub>العرض التجريبي: الموقع على **Netlify** (الذي يحوّل `/api` إلى واجهة البرمجة)، وواجهة البرمجة على **Render**، وPostgreSQL على **Neon**. تُخزَّن الملفات المُرسَلة في قاعدة البيانات (`STORAGE_BACKEND=database`)، لأن قرص Render يُمسح عند كل إعادة تشغيل.</sub>

---

## الرصد الآلي

| المصدر | طريقة القراءة | الإعداد |
| --- | --- | --- |
| **الصحافة الإلكترونية** | موجزات RSS أو Atom للمواقع (Tchad Infos، Alwihda Info، Journal du Tchad، Le Pays، allAfrica…) | `python -m scripts.add_press_sources` |
| **صفحات فيسبوك** | لا ينشر فيسبوك موجزات: تُنشئ خدمة تحويل ([rss.app](https://rss.app)) موجزًا لكل صفحة، ويقرؤه الرصد كما يقرأ موجز موقع إخباري | المصادر ← «⋮» ← *ربط موجز RSS* |
| **جامعات أخرى** | يمكن لأي برنامج إيداع محتوى | `POST /contents/batch` |

- **كل ساعة**، يوقظ سير العمل [`veille.yml`](.github/workflows/veille.yml) في GitHub Actions واجهةَ البرمجة ويطلب منها قراءة المصادر التي حان موعدها (ترويسة `X-Collect-Token`).
- لا تُؤخذ إلا مقالات الأيام السبعة الأخيرة؛ ولا يُخزَّن المقال الذي سبق استلامه مرتين.
- يصبح المقال **إشارة** إذا احتوى على كلمة مفتاحية مرصودة أو إذا قرّبه التحليل الآلي بقوة من شائعة سبق التحقق منها. أما بقية المقالات فتبقى متاحة وتغذّي عدّاد الكلمات المفتاحية.
- يجري التحقق من العناوين المقروءة: لا عناوين داخلية، وإعادات توجيه مضبوطة، وحجم محدود.

---

## التحليل الآلي

صُمِّم الذكاء الاصطناعي في SaoCheck **أداةً للفرز**، لا قاضيًا. فهو لا ينشر شيئًا ولا يكتب حكمًا أبدًا.

</div>

<p align="center">
  <img src="docs/assets/ar/pipeline.svg" alt="المسار: شائعة، ترميز CamemBERT، ثلاث وحدات، قرار الفريق، النشر" width="100%">
</p>

<div dir="rtl">

| الوحدة | الدور | الحالة |
| --- | --- | --- |
| **1. التحققات المشابهة** | تقارن كل شائعة، حسب المعنى، بالادعاءات المرجعية الـ450 وبالمقالات المنشورة وبإشارات الرصد. عند تجاوز العتبة العليا: «سبق التحقق منه؟» مع الحكم والمصدر. | قيد التشغيل |
| **2. النوع والموضوع** | تقترح أحد أنواع التلاعب السبعة وموضوعًا رسميًا؛ ويملأ الموضوع الموثوق الحقلَ إن كان فارغًا. | قيد التشغيل، كمؤشر |
| **3. الحكم المقترح** | «خاطئ أو مضلِّل» أو «صحيح»، يُحسب على نص مجرَّد من صيغ إعادة الصياغة. | معطَّل (F1 0.63 < 0.75) |

### البيانات والنتائج

</div>

<p align="center">
  <img src="docs/assets/ar/dataset.svg" alt="تكوين القاعدة المرجعية حسب المصدر وحسب الحكم" width="100%">
</p>

<p align="center">
  <img src="docs/assets/ar/ai-results.svg" alt="قيمة F1 macro للمصنِّفات وقيمة F1 حسب نوع التلاعب" width="100%">
</p>

<div dir="rtl">

> [!NOTE]
> نتائج 24 أكتوبر 2026، المستخلصة بالتحقق المتقاطع من 5 أجزاء على 401 ادعاء معتمد، دون فصل إعادتَي صياغة للشائعة نفسها أبدًا. ينتج كل تدريب تقريرًا (`ai_models/rapport.md`) يراجعه الفريق.

<details>
<summary><b>لماذا لا نكتفي بمصنِّف بسيط للحكم؟</b></summary>
<br>

- النموذج الأول من CamemBERT، المدرَّب على X-Fact (198 ادعاءً)، كان يتنبأ بـ«خاطئ» في كل الحالات مع 5 فئات (F1 macro يساوي 0.11)، ولم يكتشف في نسخته الثنائية سوى ادعاء خاطئ واحد من كل أحد عشر (F1 يساوي 0.44).
- على القاعدة الموحَّدة، تؤدي قاعدة ساذجة («فعل بصيغة الاحتمال ← خاطئ») أداءً مماثلًا لنموذج نصي (F1 يساوي 0.60 مقابل 0.59): 170 ادعاءً خاطئًا من أصل 316 مصاغة بصيغة الاحتمال، مقابل ادعاء صحيح واحد من أصل 77.
- الادعاء وحده لا يكشف صحته؛ الأدلة وحدها تفعل. وكان النموذج سيتعلّم أسلوب مدقّقي المعلومات لا صحة الأخبار.

ومن هنا جاء اختيار ثلاث وحدات، وحكمٍ مقترح لا يُفعَّل إلا بعد إثبات موثوقيته.
</details>

<details>
<summary><b>الضمانات</b></summary>
<br>

- لا يكتب الذكاء الاصطناعي حكمًا أبدًا؛ الفريق يقرر وينشر.
- يتطلب الحكم المقترح قيمة F1 macro ≥ 0.75، ونسبة استرجاع ≥ 0.6 لكل فئة، **و**موافقة الإدارة.
- لا تُستخدم المصنِّفات إلا مع نموذج الجمل الذي دُرِّبت به.
- إذا تعذّر استخدام CamemBERT، تتولى مقارنة معجمية المهمة وتشير الواجهة إلى ذلك.
- يُسجَّل كل تحليل مع اسم النموذج، حتى يمكن تتبّعه.
</details>

---

## المسار التحريري

</div>

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#f3f4f6', 'primaryBorderColor': '#9ca3af', 'primaryTextColor': '#1f2937', 'lineColor': '#6b7280'}}}%%
stateDiagram-v2
    direction LR
    Draft : ‫مسودة‬
    Published : ‫منشور‬
    Unpublished : ‫مسحوب‬
    [*] --> Draft : ‫منشور جديد (اختيار النوع)‬
    Draft --> Draft : ‫حفظ‬
    Draft --> Published : ‫نشر مباشر (محتوى مكتمل)‬
    Published --> Unpublished : ‫سحب مع ملاحظة‬
    Unpublished --> Published : ‫إعادة النشر‬
    Published --> Published : ‫تصحيح علني‬
```

<div dir="rtl">

لا توجد سلسلة مصادقة: يحفظ كاتب المحتوى مسودة أو ينشر مباشرة. يبقى زر «نشر» رماديًا وغير مفعَّل ما دامت العناصر الإلزامية ناقصة. يمكن للكاتب أو المحرّر أو رئيس التحرير أو المدير تولّي المنشور أو نشره أو تصحيحه أو سحبه؛ وتتحقق واجهة البرمجة من كل إجراء وتسجّله. ويتطلب أي تعديل على مقال منشور دائمًا ملاحظة تصحيح تظهر على البوابة.

---

## نموذج البيانات

</div>

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ffffff', 'primaryBorderColor': '#9ca3af', 'primaryTextColor': '#1f2937', 'lineColor': '#9ca3af'}}}%%
erDiagram
    SOURCE ||--o{ CONTENT : "‫يجمع‬"
    CONTENT ||--o{ CLAIM : "‫يحتوي‬"
    CLAIM ||--o{ INVESTIGATION : "‫يخضع لـ‬"
    CLAIM ||--o{ AI_ANALYSIS : "‫يُحلَّل بـ‬"
    CLAIM ||--o{ ALERT : "‫يطلق‬"
    CLAIM ||--o{ FACT_CHECK : "‫ينتهي إلى‬"
    INVESTIGATION ||--o{ EVIDENCE : "‫يجمع‬"
    USER ||--o{ INVESTIGATION : "‫يُكلَّف بـ‬"
    USER ||--o{ FACT_CHECK : "‫يكتب‬"
    FACT_CHECK ||--o{ CORRECTION : "‫ينشر‬"
    REFERENCE_CLAIM ||--o{ AI_EMBEDDING : "‫يُرمَّز إلى‬"

    CLAIM {
        string reference "SIG-0001"
        text claim_text
        string thematique
        string risk_level
        string status
    }
    AI_ANALYSIS {
        string model
        string prediction
        float confidence
        json details
    }
    FACT_CHECK {
        string slug
        string status
        string verdict
        html context
        html conclusion
    }
    REFERENCE_CLAIM {
        string external_id "TD-AC-001"
        text claim_text
        string verdict
        string manipulation_type
        string thematique
    }
```

<div dir="rtl">

<details>
<summary><b>الجداول الـ27</b></summary>
<br>

| المجال | الجداول |
| --- | --- |
| الحسابات | `users`، `password_tokens` |
| الرصد | `sources`، `source_events`، `contents`، `claims`، `alerts`، `watch_keywords` |
| التحقيقات | `investigations`، `investigation_files`، `evidence` |
| التحرير | `fact_checks`، `fact_check_events`، `fact_check_corrections`، `publications`، `publication_backups` |
| الجمهور | `public_submissions`، `submission_files`، `error_reports`، `topic_suggestions`، `contact_messages`، `newsletter_subscribers` |
| التحليل الآلي | `ai_analyses`، `ai_embeddings`، `reference_claims` |
| الملفات | `stored_files` (الملفات المُرسَلة المخزَّنة في قاعدة البيانات) |
| الإعدادات | `app_settings` |

ترحيلات Alembic من `0001_initial` إلى `0011_parcours_emi` (أحد عشر ترحيلًا)، ينقل كلٌّ منها البيانات الموجودة.
</details>

---

## التقنيات المستخدمة

| الطبقة | التقنيات |
| --- | --- |
| **الواجهة** | React، TypeScript (صارم)، Vite، Tailwind CSS، React Router، Font Awesome · واجهة بالفرنسية والإنجليزية والعربية (النص العربي محاذى لليمين) |
| **الخادم** | Python، FastAPI، SQLAlchemy 2، Alembic، Pydantic 2، PostgreSQL |
| **الأمان** | bcrypt، رموز JWT، تحديد عدد المحاولات، تشفير Fernet لرموز المصادر، تنقية HTML (nh3)، فحص المحتوى الفعلي للملفات |
| **الذكاء الاصطناعي** | sentence-transformers (`dangvantuan/sentence-camembert-base`)، PyTorch CPU، scikit-learn، NumPy |
| **الجودة** | pytest على قاعدة PostgreSQL حقيقية، Ruff، تجميع TypeScript صارم، مسارات متصفح بـ Playwright |
| **النشر** | العرض التجريبي: Netlify (الموقع)، Render (واجهة البرمجة)، Neon (PostgreSQL)، GitHub Actions (الجمع كل ساعة). الإنتاج: خادم WenakLabs مع Docker Compose وnginx على العنوان www.saocheck.org ([الدليل بالفرنسية](deployment/production/README.md)) |

---

## البدء السريع

**المتطلبات:** Git، Python 3.11 أو أحدث، Node.js 18 أو أحدث، PostgreSQL 14 أو أحدث.

### 1. قاعدة البيانات

أنشئ مستخدمًا وقاعدتَي بيانات (يجب أن ينتهي اسم قاعدة الاختبارات بـ `_test`):

</div>

```sql
CREATE USER saocheck WITH PASSWORD 'choose-a-password';
CREATE DATABASE saocheck OWNER saocheck;
CREATE DATABASE saocheck_test OWNER saocheck;
```

<div dir="rtl">

### 2. واجهة البرمجة

</div>

<details open>
<summary><b>Windows (PowerShell)</b></summary>

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env        # then fill in SECRET_KEY, CREDENTIALS_KEY, POSTGRES_*
alembic upgrade head

$env:SAOCHECK_ADMIN_EMAIL = "you@example.org"
$env:SAOCHECK_ADMIN_PASSWORD = "AStrongPassword"
python -m scripts.create_admin

uvicorn app.main:app --reload
```
</details>

<details>
<summary><b>Linux / macOS</b></summary>

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env               # then fill in SECRET_KEY, CREDENTIALS_KEY, POSTGRES_*
alembic upgrade head
SAOCHECK_ADMIN_EMAIL=you@example.org SAOCHECK_ADMIN_PASSWORD=AStrongPassword python -m scripts.create_admin
uvicorn app.main:app --reload
```
</details>

<div dir="rtl">

للتحقق: يعيد العنوان `http://localhost:8000/api/v1/health/database` القيمة `{"status":"ok","database":"connected"}`. التوثيق التفاعلي: `http://localhost:8000/docs` (خارج بيئة الإنتاج).

### 3. الواجهة

</div>

```bash
cd frontend
npm install
echo "VITE_API_BASE_URL=http://localhost:8000/api/v1" > .env
npm run dev
```

<div dir="rtl">

يعمل الموقع على `http://localhost:5173`؛ ولوحة التحكم على `/connexion`.

### 4. التحليل الآلي (موصى به)

</div>

```bash
cd backend
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements-ai.txt
python -m scripts.import_reference_claims Base_de_donnee_SaoCheck.AI.xlsx
python -m scripts.train_ai_models          # writes ai_models/rapport.md
```

<div dir="rtl">

ثم في لوحة التحكم: **الإدارة ← إعدادات الذكاء الاصطناعي ← إعادة التحميل**. عند التشغيل الأول، يُنزَّل نموذج CamemBERT (نحو 450 ميغابايت) ويُحفظ في الذاكرة المؤقتة.

> [!TIP]
> إذا توقّف التنزيل، اضبط `HF_HUB_DISABLE_XET=1` ثم أعد المحاولة: يستأنف النقل من حيث توقّف.

</div>

<details>
<summary><b>Docker (API + PostgreSQL)</b></summary>

```bash
cd backend
cp .env.example .env
docker compose up --build          # migrations run when the API starts
```
</details>

<div dir="rtl">

<details>
<summary><b>أهم متغيرات البيئة</b></summary>
<br>

| المتغير | الدور |
| --- | --- |
| `SECRET_KEY` | توقيع الرموز؛ 32 حرفًا عشوائيًا على الأقل في الإنتاج |
| `CREDENTIALS_KEY` | مفتاح Fernet لتشفير رموز المصادر |
| `POSTGRES_SERVER`، `POSTGRES_PORT`، `POSTGRES_DB`، `POSTGRES_USER`، `POSTGRES_PASSWORD` | الاتصال بـ PostgreSQL |
| `CORS_ORIGINS` | العناوين المسموح لها باستدعاء واجهة البرمجة |
| `DASHBOARD_URL`، `SITE_URL`، `PUBLIC_API_URL` | الروابط المرسلة في رسائل البريد والعنوان العام للصور |
| `STORAGE_BACKEND` | `disk` (مجلد `UPLOAD_DIR`) أو `database` (للمستضيفين بلا قرص دائم) |
| `COLLECT_TOKEN` | رمز الجمع المجدول (القيمة نفسها لسرّ GitHub `SAOCHECK_COLLECT_TOKEN`) |
| `CFA_SANDBOX_*` | بيئة الذكاء الاصطناعي التجريبية لـ Code for Africa (مفتاح الفريق في ملف `.env` على الخادم، وليس في المستودع أبدًا) |
| `UPLOAD_DIR`، `MAX_UPLOAD_MB`، `MAX_ANALYSIS_MB` | تخزين الملفات وحجمها |
| `SMTP_*`، `NOTIFY_EMAILS` | إرسال البريد الإلكتروني (معطَّل إذا كانت فارغة) |
| `AI_EMBEDDING_MODEL`، `AI_MODELS_DIR`، `AI_MATCH_MIN`، `AI_MATCH_STRONG` | نموذج الجمل والمصنِّفات وعتبات التشابه |

القائمة الكاملة مع الشروح في `backend/.env.example`.
</details>

> [!CAUTION]
> لا تُودِع أبدًا ملف `.env` أو كلمة مرور أو مفتاحًا، ولا حتى في ملف `.env.example`: فهذه النماذج لا تحتوي إلا على قيم وهمية. يتجاهل Git ملفات `.env` و`.env.*` والمجلدات `.venv` و`uploads/` و`ai_models/` والنماذج `*.joblib`.

---

## واجهة البرمجة (API)

<details>
<summary><b>المسارات الرئيسية</b> (البادئة <code>/api/v1</code>)</summary>
<br>

| المورد | المسارات |
| --- | --- |
| الحالة | `GET /health`، `GET /health/database` |
| المصادقة | `POST /auth/register`، `POST /auth/login`، `GET/PATCH /auth/me`، `POST /auth/me/password`، `POST /auth/password/forgot`، `POST /auth/password/reset` |
| الأعضاء | `GET/POST /users`، `GET/PATCH/DELETE /users/{id}`، `POST /users/{id}/invitation` |
| المصادر | `GET/POST /sources`، `GET /sources/overview`، `GET/PATCH/DELETE /sources/{id}`، `GET /sources/{id}/events`، `POST /sources/{id}/test`، `POST /sources/{id}/collect`، `POST /sources/collect`، `POST /sources/collect/scheduled` |
| المحتوى | `GET/POST /contents`، `POST /contents/batch` (الجامعات) |
| الإشارات | `GET/POST /claims` (مع العدّ حسب مستوى الخطورة)، `GET/PATCH /claims/{id}`، `GET /claims/{id}/signal` |
| التنبيهات والكلمات المفتاحية | `GET/POST /alerts`، `PATCH /alerts/{id}`، `GET/POST /keywords`، `PATCH/DELETE /keywords/{id}`، `GET/PATCH /settings` |
| التحقيقات | `GET/POST /investigations`، `POST /investigations/analyses`، `GET/PATCH /investigations/{id}` |
| التحليل الآلي | `GET /ai/status`، `POST /ai/similar`، `POST /ai/knowledge`، `GET/POST /ai/claims/{id}/analysis`، `POST /ai/reindex`، `POST /ai/analyze-pending` |
| التحققات | `GET/POST /fact-checks`، `GET/PATCH/DELETE /fact-checks/{id}`، `POST /fact-checks/{id}/transitions` |
| المنشورات | `GET/POST /publications`، `GET/PATCH/DELETE /publications/{id}`، `POST /publications/{id}/status`، `POST /media/images`، `POST /media/documents` |
| البوابة | `GET /public/fact-checks`، `GET /public/fact-checks/{slug}`، `GET /public/fact-checks/verdict-counts`، `GET /public/corrections`، `GET /public/redirects`، `GET /public/publications`، `GET /public/publications/{slug}`، `GET /public/media/{file}`، `GET /public/documents/{file}`، `GET /public/dashboard/*` (المرصد) |
| استمارات الجمهور | `POST /public/contact`، `/public/error-reports`، `/public/topic-suggestions`، `/public/newsletter`، `/public/submissions` |
| صندوق الوارد | `GET /inbox/{type}`، `GET/PATCH /inbox/{type}/{id}`، `POST /inbox/submissions/{id}/claim` |
| لوحة التحكم | `GET /dashboard/stats`، `GET /dashboard/overview`، `GET /dashboard/monitoring` |

التفاصيل في `backend/README.md` (بالفرنسية) وفي التوثيق التفاعلي `/docs`.
</details>

---

## الجودة والاختبارات

</div>

```bash
cd backend
pip install -r requirements-dev.txt
pytest                     # 126 tests on a dedicated PostgreSQL database (saocheck_test)
ruff check app scripts tests

cd ../frontend
npx tsc -b --noEmit        # strict TypeScript compilation
npm run lint               # oxlint
npm run build
```

<div dir="rtl">

تغطي الاختبارات الحسابات والأدوار، والمسار التحريري، واستمارات الجمهور، والوسائط، والرصد والجمع (موجزات RSS، صفحات فيسبوك عبر الموجزات، رفض العناوين الداخلية)، ودورات التربية الإعلامية، وتوافق الترحيلات مع النماذج، والتحليل الآلي (التحققات المشابهة، المصنِّفات، الحكم المقفل). كما جرى التحقق من المسارات الرئيسية للوحة التحكم في متصفح آلي.

---

## بنية المستودع

</div>

<details>
<summary><b>شجرة الملفات</b></summary>

```text
saocheck-platform/
├── .github/workflows/       # veille.yml: hourly collection
├── deployment/production/   # production: Docker Compose, nginx, HTTPS, backups (see its README)
├── frontend/
│   └── src/
│       ├── components/      # ai, auth, editor, layout, public, ui
│       ├── content/ data/   # portal texts, media literacy courses, partners
│       ├── hooks/           # scrollable lists…
│       ├── pages/           # public (portal), dashboard (team), auth
│       ├── services/        # API client, cache, per-domain access
│       ├── context/         # authentication, language
│       ├── i18n/            # FR / EN / AR translations
│       ├── constants/ types/ utils/
│       └── App.tsx
├── backend/
│   ├── app/
│   │   ├── ai/              # encoders, similarity index, classifiers, analysis
│   │   ├── api/endpoints/   # 18 route modules
│   │   ├── core/            # configuration, security, limits, encryption
│   │   ├── models/ schemas/ services/
│   │   └── main.py
│   ├── alembic/versions/    # 0001 → 0011
│   ├── scripts/             # create_admin, add_press_sources, import_fact_checks, import_reference_claims,
│   │                        # train_ai_models, sandbox_ingest, legacy_redirects, server_start.sh
│   ├── saocheck-sandbox/    # access check for the Code for Africa AI Sandbox
│   ├── tests/               # 20 files, 126 tests
│   ├── requirements.txt  requirements-ai.txt  requirements-dev.txt
│   └── docker-compose.yml
└── docs/assets/             # figures and screenshots (Arabic figures in docs/assets/ar)
```
</details>

<div dir="rtl">

الشيفرة وتعليقاتها مكتوبة بالفرنسية، وهي لغة العمل لدى فريق SaoCheck.

---

## خارطة الطريق

| المرحلة | المحاور |
| --- | --- |
| **منجز** | الأسس: دفتر الشروط، هندسة المعلومات، نظام التصميم والنماذج الأولية · المنصة: البوابة العامة الموصولة بواجهة البرمجة، لوحة التحكم والمسار التحريري، الحسابات والأدوار والإعدادات · التحليل الآلي: قاعدة من 450 ادعاءً، التحققات المشابهة بـ CamemBERT، النوع والموضوع · الإطلاق: عرض تجريبي على Netlify وRender وNeon، رصد الصحافة وفيسبوك كل ساعة، دورات التربية الإعلامية · التربية الإعلامية: 8 مسارات تكوينية، اختبار مُقيَّم وشهادة، نشر مباشر |
| **قيد الإنجاز** | الانفتاح: يوم العرض (Demo Day) لدى Code for Africa، نشر الشيفرة مفتوحة المصدر |
| **الخطوات التالية** | الرصد: شبكات تواصل أخرى، Meta Content Library · البيانات: 122 ادعاءً إقليميًا صحيحًا، إعادة التدريب والقرار بشأن الحكم · التجربة الميدانية: غرفة تحرير SaoCheck، آراء المستخدمين، الاستضافة النهائية |

---

## المبادئ

| المبدأ | الالتزام |
| --- | --- |
| **الإنسان في قلب العملية** | الذكاء الاصطناعي يقترح والفريق يقرر. لا يُصدَر أي حكم آليًا. |
| **قابلية التتبّع** | ادعاء ← أدلة ← تحليل ← قرار ← حكم: كل خطوة مسجَّلة. |
| **الشفافية** | تصحيحات علنية، ومصادر مذكورة، ونتائج النماذج وحدودها موثّقة. |
| **السياق المحلي** | مصادر تشاد ومنطقة الساحل ولغاتهما وواقعهما المعلوماتي. |

---

## الفريق والسياق

يطوّر SaoCheck **Pantouin Adjinsala** ([P-Adjinsala](https://github.com/P-Adjinsala))، زميل برنامج AI for Good لدى **Code for Africa**، مع **WenakLabs** والفريق التحريري لـ SaoCheck في تشاد.

## المساهمة

</div>

```bash
git checkout -b feature/feature-name
git commit -m "feat: short description"
git push origin feature/feature-name
```

<div dir="rtl">

أعراف رسائل الإيداع: `feat`، `fix`، `refactor`، `docs`، `test`، `chore`، `style`. قبل طلب الدمج يجب أن تنجح: `pytest` و`ruff check` و`npx tsc -b --noEmit` و`npm run build`.

## الأمان

للإبلاغ عن ثغرة، راسلوا **contact@wenaklabs.org** بدلًا من فتح بلاغ علني. لا يجوز أن يدخل أي سرّ إلى المستودع: تبقى المفاتيح وكلمات المرور في متغيرات البيئة لدى المستضيفين.

## الترخيص

لم يُحدَّد بعد.

> [!WARNING]
> SaoCheck أداة مساعدة على التحقق. تحليلاتها الآلية عناصر تساعد على اتخاذ القرار: يجب مقارنتها بالمصادر واعتمادها من مدقّق معلومات.

</div>

<div align="center">
<br>
<sub><b>SaoCheck</b> · من أجل معلومات أكثر موثوقية وشفافية وإتاحة في تشاد ومنطقة الساحل.</sub>
<br>
<sub>رصد · تحليل · تحقق · نشر</sub>
</div>
