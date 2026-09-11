const ar = {
  common: {
    save: "حفظ التغييرات",
    cancel: "إلغاء",
    edit: "تعديل",
    delete: "حذف",
    activate: "تفعيل",
    deactivate: "تعطيل",
    close: "إغلاق",
    search: "بحث",
    export: "تصدير",
    download: "تنزيل",
    loading: "جارٍ التحميل...",
    saving: "جارٍ الحفظ...",
    online: "متصل",
    offline: "غير متصل",
    active: "نشط",
    inactive: "غير نشط",
    yes: "نعم",
    no: "لا",
    back: "رجوع",
    next: "التالي",
    confirm: "تأكيد",
  },

  language: {
    label: "اللغة",
    french: "Français",
    english: "English",
    arabic: "العربية",
    changed: "تم تغيير اللغة",
  },

  navigation: {
    dashboard: "لوحة التحكم",
    monitoring: "المراقبة الذكية",
    investigations: "التحقيقات بالذكاء الاصطناعي",
    sources: "المصادر المراقبة",
    publicPortal: "البوابة العامة",
    administration: "الإدارة",
    settings: "الإعدادات",
    logout: "تسجيل الخروج",
  },

  header: {
    submitFact: "إرسال معلومة",
    notifications: "الإشعارات",
    profile: "الملف الشخصي",
  },

  settings: {
    title: "الإعدادات والملف الشخصي",
    subtitle: "إدارة معلوماتك وتفضيلات العمل الخاصة بك.",

    profile: "الملف الشخصي",
    notifications: "الإشعارات",
    language: "اللغة",
    security: "الأمان",
    preferences: "التفضيلات",

    profileTitle: "المعلومات الشخصية والمهنية",
    fullName: "الاسم الكامل",
    email: "البريد الإلكتروني",
    organization: "المنظمة / الوسيلة الإعلامية",
    phone: "الهاتف",
    bio: "السيرة الذاتية",
    profilePhoto: "الصورة الشخصية",
    changePhoto: "تغيير الصورة",
    removePhoto: "حذف الصورة",

    verifiedAccount: "حساب موثّق",
    role: "الدور المعيّن",
    lastLogin: "آخر تسجيل دخول",
    authentication: "المصادقة",
    securityLevel: "مستوى الأمان",

    twoFactor: "المصادقة الثنائية",
    enabled: "مفعّلة",

    saveSuccess: "تم حفظ إعداداتك.",
    photoUpdated: "تم تحديث الصورة الشخصية.",
    photoRemoved: "تم حذف الصورة الشخصية.",
    invalidPhoto: "يرجى اختيار صورة JPG أو PNG أو WEBP بحجم أقل من 5 ميغابايت.",
    invalidName: "يرجى إدخال اسمك الكامل.",
    invalidEmail: "يرجى إدخال بريد إلكتروني صالح.",
    invalidOrganization: "يرجى إدخال اسم المنظمة.",

    exportProfile: "تصدير الملف الشخصي",
    logout: "تسجيل الخروج",
    changePassword: "تغيير كلمة المرور",
  },

  dashboard: {
    title: "لوحة التحكم العامة",
    subtitle: "نظرة عامة على أنشطة المراقبة والتحقيق.",
    last24h: "آخر 24 ساعة",
    last7days: "آخر 7 أيام",
    last30days: "آخر 30 يوماً",

    analyzedContent: "المحتوى الذي تم تحليله",
    suspiciousContent: "المحتوى المشبوه",
    activeAlerts: "التنبيهات النشطة",
    averageConfidence: "متوسط ثقة الذكاء الاصطناعي",

    latestAlerts: "أحدث التنبيهات",
    recentReports: "أحدث التقارير",
    activeSources: "المصادر النشطة",
    analyze: "تحليل",
  },

  monitoring: {
    title: "المراقبة الذكية",
    activeMonitoring: "المراقبة في الوقت الحقيقي مفعّلة",
    sourcesMonitored: "مصدر تتم مراقبته في تشاد",
    filters: "الفلاتر",
    all: "الكل",
    exportData: "تصدير البيانات",
    trends: "اكتشاف الاتجاهات",
    realtimeFeed: "التدفق في الوقت الحقيقي",
  },

  investigations: {
    title: "مختبر التحقيقات بالذكاء الاصطناعي والتحقق من المعلومات",
    subtitle: "تحليل المحتوى المشبوه والتحقق منه وتوثيقه.",
    operational: "واجهة API تعمل",
    textAnalysis: "تحليل النصوص والروابط",
    deepfake: "تحليل الصوت والتزييف العميق",
    ocr: "التعرف الضوئي على المستندات الرسمية",
    digitalTree: "شجرة المصدر الرقمي",
    analyze: "بدء التحليل بالذكاء الاصطناعي",
    clear: "مسح",
  },

  sources: {
    title: "المصادر المراقبة وموصلات جمع البيانات",
    subtitle: "تجميع القنوات التي تراقبها SaoCheck.AI.",
    newSource: "ربط مصدر جديد",
    activeConnectors: "الموصلات النشطة",
    messagesPerHour: "الرسائل / ساعة",
    alerts: "التنبيهات",
    reliability: "الموثوقية",
    connected: "متصل",
    synchronizing: "جارٍ المزامنة...",
  },

  administration: {
    title: "وحدة الإدارة",
    subtitle: "التحكم المركزي في الوصول وإعدادات الذكاء الاصطناعي وأمان SaoCheck.AI.",
    systemOnline: "النظام متصل",
    synchronize: "مزامنة",
    users: "إدارة المستخدمين",
    roles: "إدارة الأدوار",
    keywords: "الكلمات المفتاحية المراقبة",
    aiConfiguration: "إعدادات الذكاء الاصطناعي",
    alertSettings: "إعدادات التنبيهات",
    apiIntegrations: "تكاملات API",
    addUser: "إضافة",
    directory: "دليل المستخدمين",
    user: "المستخدم",
    assignedRole: "الدور المعيّن",
    status: "الحالة",
    lastConnection: "آخر اتصال",
    actions: "الإجراءات",
  },

  submission: {
  title: "إرسال خبر للتحقق",
  subtitle: "المرصد المدني للتحقق من الأخبار في تشاد",
  titleLabel: "عنوان الخبر:",
  titlePlaceholder: "مثال: تم الإعلان عن إجراء جديد...",
  descriptionLabel: "وصف الخبر:",
  descriptionPlaceholder:
    "اشرح سبب ضرورة التحقق من هذه المعلومة وقدم السياق الكافي...",
  urlLabel: "رابط المنشور:",
  categoryLabel: "الفئة:",
  submit: "إرسال للتحقق",
  requiredFields:
    "العنوان والوصف مطلوبان.",
  info:
    "تتم معالجة البلاغات من طرف محللينا، مع تحديد أولوية الاستجابة بناءً على مستوى الانتشار والمخاطر المحددة.",
  categories: {
    politics: "السياسة",
    economy: "الاقتصاد",
    education: "التعليم",
    security: "الأمن",
    health: "الصحة",
    other: "أخرى",
  },
},

submissionConfirmation: {
  title: "تم إرسال الطلب بنجاح!",
  message:
    "تم إرسال بلاغك إلى فريق التحقق. ستتلقى إشعاراً عند اكتمال عملية التحقق.",
  messageWithTitle:
    "تم إرسال بلاغك «{title}» إلى فريق التحقق. ستتلقى إشعاراً عند اكتمال عملية التحقق.",
  dashboard: "العودة إلى لوحة التحكم",
  another: "إرسال خبر آخر",
},

sourceLink: {
  title: "ربط مصدر معلومات جديد",
  subtitle:
    "إعداد موصل جمع البيانات لمنصة SaoCheck AI",
  channel: "نوع القناة / المنصة:",
  name: "اسم المصدر: *",
  namePlaceholder:
    "مثال: إذاعة تشاد FM 94.0، مصدر N'Djamena Info، قناة Telegram للأمن...",
  url: "الرابط أو اسم المستخدم أو معرف القناة:",
  urlPlaceholder:
    "مثال: https://x.com/search?q=%23Chad أو https://t.me/my_channel",
  category: "فئة المعلومات:",
  region: "المقاطعة / المنطقة في تشاد:",
  frequency: "تواتر المزامنة مع الذكاء الاصطناعي:",
  token: "رمز وصول API / Bot Token (اختياري):",
  tokenPlaceholder:
    "Bearer token أو Bot token أو API Key...",
  test: "اختبار الموصل",
  submit: "ربط وتفعيل المصدر",
  requiredName: "اسم المصدر مطلوب.",
  testSuccess:
    "تم اختبار الموصل بنجاح. يمكن الآن تفعيل الإعداد.",
  channels: {
    twitter: "Twitter / X (Stream API / Hashtag / Account)",
    facebook: "Facebook (صفحة عامة)",
    telegram: "Telegram (قناة عامة)",
    rss: "تغذية RSS للأخبار",
  },
  categories: {
    politicsSecurity: "السياسة والأمن",
    economy: "الاقتصاد والمالية",
    health: "الصحة العامة",
    societyEducation: "المجتمع والتعليم",
  },
  regions: {
    national: "وطني (تشاد)",
  },
  frequencies: {
    realtime: "في الوقت الفعلي",
    fifteenMinutes: "كل 15 دقيقة",
    hourly: "كل ساعة",
    daily: "يومياً (منتصف الليل)",
  },
},

sourceConfirmation: {
  title: "تم ربط المصدر وتفعيله!",
  message:
    "أصبح الموصل يعمل الآن. تتم مزامنة تدفقات المعلومات في الوقت الفعلي مع المنصة.",
  messageWithName:
    "تم ربط المصدر «{name}» وتفعيله. تتم الآن مزامنة تدفقات المعلومات مع المنصة.",
  manage: "إدارة المصادر",
  another: "إعداد مصدر آخر",
},

  public: {
    home: "الرئيسية",
    verifications: "التحققات",
    about: "حول المنصة",
    contact: "اتصل بنا",
  },
};

export default ar;