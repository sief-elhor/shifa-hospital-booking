export type Language = 'ar' | 'en';

export interface Translations {
  brand: string;
  pageTitle: string;
  langSwitchLabel: string;
  langSwitchAria: string;
  nav: {
    home: string;
    hospitals: string;
    appointments: string;
    chat: string;
    admin: string;
    profile: string;
    mainNavAria: string;
  };
  auth: {
    signInGoogle: string;
    signInGoogleShort: string;
    signInGoogleFull: string;
    signInToConfirm: string;
    signOut: string;
    signInError: string;
    close: string;
    defaultUserName: string;
    roleAdmin: string;
    roleUser: string;
  };
  hero: {
    title: string;
    subtitle: string;
    ctaBook: string;
    ctaChat: string;
    imageAlt: string;
  };
  stats: {
    hospitalsValue: string;
    hospitalsLabel: string;
    doctorsValue: string;
    doctorsLabel: string;
    assistantValue: string;
    assistantLabel: string;
    pwaValue: string;
    pwaLabel: string;
  };
  home: {
    featuredTitle: string;
    featuredSubtitle: string;
    viewAll: string;
  };
  hospitals: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    noResultsTitle: string;
    noResultsSubtitle: string;
    resetFilters: string;
    reviews: string;
    emergency24h: string;
    startingFrom: string;
    currency: string;
    bookNow: string;
    yearsExp: (years: number) => string;
  };
  booking: {
    stepDepartment: string;
    stepDoctor: string;
    stepDate: string;
    stepTime: string;
    stepPatient: string;
    patientNameLabel: string;
    patientNamePlaceholder: string;
    patientPhoneLabel: string;
    patientPhonePlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    clinicFee: string;
    confirmButton: string;
    submitting: string;
    successTitle: string;
    successMessage: (doctor: string, date: string, time: string) => string;
    errorSignIn: string;
    errorName: string;
    errorPhone: string;
    errorSelection: string;
    errorSave: string;
    closeAria: string;
    today: string;
    tomorrow: string;
  };
  status: {
    confirmed: string;
    cancelled: string;
    completed: string;
    all: string;
    confirmedPlural: string;
    cancelledPlural: string;
  };
  appointments: {
    title: string;
    totalPrefix: string;
    loading: string;
    emptyTitle: string;
    emptySubtitle: string;
    browseButton: string;
    feeLabel: string;
    notesPrefix: string;
    patientPrefix: string;
    cancelButton: string;
    cancelling: string;
    signedOutTitle: string;
    signedOutSubtitle: string;
  };
  admin: {
    kicker: string;
    title: string;
    tabAppointments: string;
    tabUsers: string;
    statTotal: string;
    statConfirmed: string;
    statCompleted: string;
    statUsers: string;
    loading: string;
    empty: string;
    doctorPrefix: string;
    markCompleted: string;
    reconfirm: string;
    cancel: string;
    tableName: string;
    tableEmail: string;
    tablePhone: string;
    tableRole: string;
  };
  chat: {
    title: string;
    subtitle: string;
    bookShortcut: string;
    clearChat: string;
    floatingLabel: string;
    floatingAria: string;
    welcome: string;
    loading: string;
    errorFallback: string;
    inputPlaceholder: string;
    sendAria: string;
    quickPrompts: string[];
  };
  profile: {
    defaultPhoneLabel: string;
    savePhone: string;
    saving: string;
    phoneSaved: string;
    signedOutTitle: string;
    signedOutSubtitle: string;
    pwaTitle: string;
    pwaSubtitle: string;
  };
  pwa: {
    installShort: string;
    installDownload: string;
    installCardNow: string;
    installCardGuide: string;
    modalTitle: string;
    modalSubtitle: string;
    iosSteps: [string, string, string];
    otherSteps: [string, string, string];
    gotIt: string;
  };
  offline: {
    message: string;
  };
  errorBoundary: {
    title: string;
    subtitle: string;
    reload: string;
  };
  footer: {
    brandLine: string;
    emergencyLine: string;
  };
}

export const translations: Record<Language, Translations> = {
  ar: {
    brand: 'شفاء',
    pageTitle: 'شفاء — مواعيد المستشفيات',
    langSwitchLabel: 'English',
    langSwitchAria: 'Switch language to English',
    nav: {
      home: 'الرئيسية',
      hospitals: 'المستشفيات',
      appointments: 'مواعيدي',
      chat: 'المساعد',
      admin: 'الإدارة',
      profile: 'حسابي',
      mainNavAria: 'التنقل الرئيسي',
    },
    auth: {
      signInGoogle: 'دخول Google',
      signInGoogleShort: 'دخول Google',
      signInGoogleFull: 'تسجيل الدخول بإيميل Google',
      signInToConfirm: 'سجل دخول بحساب Google للتأكيد',
      signOut: 'تسجيل الخروج',
      signInError: 'تعذر تسجيل الدخول بحساب Google. يرجى المحاولة مرة أخرى.',
      close: 'إغلاق',
      defaultUserName: 'مستخدم شفاء',
      roleAdmin: 'مدير النظام (Admin)',
      roleUser: 'مستخدم (User)',
    },
    hero: {
      title: 'مواعيد المستشفيات بين يديك، بسرعة وهدوء',
      subtitle:
        'احجز كشفك في أفضل المستشفيات والعيادات، تابع حجوزاتك بحساب Google من أي جهاز، واستشر المساعد الطبي الذكي قبل زيارتك.',
      ctaBook: 'احجز موعدك الآن',
      ctaChat: 'تحدث مع المساعد الطبي',
      imageAlt: 'ردهة مستشفى حديثة مضاءة بنور النهار الطبيعي',
    },
    stats: {
      hospitalsValue: '4+',
      hospitalsLabel: 'مستشفيات ومراكز طبية معتمدة',
      doctorsValue: '12+',
      doctorsLabel: 'استشاري في أهم التخصصات',
      assistantValue: '24/7',
      assistantLabel: 'مساعد طبي ذكي لتوجيهك',
      pwaValue: 'PWA',
      pwaLabel: 'قابل للتثبيت كتطبيق على الهاتف',
    },
    home: {
      featuredTitle: 'أبرز المستشفيات المتاحة',
      featuredSubtitle: 'اختر المستشفى والطبيب المناسب واحجز موعدك خلال ثوانٍ.',
      viewAll: 'عرض الكل',
    },
    hospitals: {
      title: 'دليل المستشفيات والعيادات',
      subtitle: 'ابحث باسم المستشفى، المدينة، أو التخصص الطبي.',
      searchPlaceholder: 'ابحث عن مستشفى أو تخصص...',
      noResultsTitle: 'لا توجد نتائج مطابقة للبحث',
      noResultsSubtitle: 'جرّب تغيير التخصص أو البحث بكلمة أخرى.',
      resetFilters: 'عرض جميع المستشفيات',
      reviews: 'تقييم',
      emergency24h: 'طوارئ 24 ساعة',
      startingFrom: 'الكشف يبدأ من',
      currency: 'ج.م',
      bookNow: 'احجز موعداً',
      yearsExp: (years) => `خبرة ${years} سنة`,
    },
    booking: {
      stepDepartment: '1. اختر التخصص الطبي',
      stepDoctor: '2. اختر الطبيب',
      stepDate: '3. اختر اليوم',
      stepTime: '4. اختر الساعة',
      stepPatient: '5. بيانات المريض',
      patientNameLabel: 'الاسم الكامل',
      patientNamePlaceholder: 'مثال: أحمد محمد علي',
      patientPhoneLabel: 'رقم الهاتف',
      patientPhonePlaceholder: '01012345678',
      notesLabel: 'ملاحظات للطبيب (اختياري)',
      notesPlaceholder: 'أعراض أو استفسار مختصر قبل الكشف...',
      clinicFee: 'رسوم الكشف بالمستشفى',
      confirmButton: 'تأكيد وحفظ الموعد',
      submitting: 'جاري تأكيد الحجز...',
      successTitle: 'تم تأكيد موعدك بنجاح',
      successMessage: (doctor, date, time) =>
        `تم حفظ حجزك لدى ${doctor} يوم ${date} الساعة ${time}.`,
      errorSignIn: 'يرجى تسجيل الدخول بحساب Google أولاً لتأكيد الحجز.',
      errorName: 'يرجى إدخال اسم المريض بالكامل.',
      errorPhone: 'يرجى إدخال رقم هاتف صحيح للتواصل.',
      errorSelection: 'يرجى اختيار الطبيب والموعد المناسب.',
      errorSave: 'تعذر حفظ الموعد. يرجى التحقق من الاتصال والمحاولة مرة أخرى.',
      closeAria: 'إغلاق',
      today: 'اليوم',
      tomorrow: 'غداً',
    },
    status: {
      confirmed: 'مؤكد',
      cancelled: 'ملغي',
      completed: 'مكتمل',
      all: 'الكل',
      confirmedPlural: 'مؤكدة',
      cancelledPlural: 'ملغية',
    },
    appointments: {
      title: 'مواعيدي المحجوزة',
      totalPrefix: 'إجمالي المواعيد المسجلة:',
      loading: 'جاري تحميل مواعيدك...',
      emptyTitle: 'لا توجد مواعيد في هذه القائمة حالياً',
      emptySubtitle: 'يمكنك اختيار المستشفى والطبيب وحجز موعدك القادم خلال دقيقة.',
      browseButton: 'استعراض المستشفيات',
      feeLabel: 'الكشف',
      notesPrefix: 'ملاحظات:',
      patientPrefix: 'المريض:',
      cancelButton: 'إلغاء الموعد',
      cancelling: 'جاري الإلغاء...',
      signedOutTitle: 'تابع مواعيدك الطبية في مكان واحد',
      signedOutSubtitle:
        'سجل دخولك باستخدام بريد Google لحفظ جميع حجوزات المستشفيات ومراجعتها من أي جهاز.',
    },
    admin: {
      kicker: 'لوحة تحكم مدير النظام',
      title: 'إدارة الحجوزات والمستخدمين',
      tabAppointments: 'كل الحجوزات',
      tabUsers: 'المستخدمون',
      statTotal: 'إجمالي الحجوزات',
      statConfirmed: 'حجوزات مؤكدة',
      statCompleted: 'كشوفات مكتملة',
      statUsers: 'حسابات مسجلة',
      loading: 'جاري تحميل الحجوزات...',
      empty: 'لا توجد حجوزات في هذا التصنيف حالياً.',
      doctorPrefix: 'الطبيب:',
      markCompleted: 'تحديد كمكتمل',
      reconfirm: 'إعادة تأكيد',
      cancel: 'إلغاء',
      tableName: 'الاسم',
      tableEmail: 'البريد الإلكتروني',
      tablePhone: 'الهاتف',
      tableRole: 'الصلاحية',
    },
    chat: {
      title: 'مساعد شفاء الطبي',
      subtitle: 'استشارات توجيهية سريعة لاختيار التخصص والمستشفى',
      bookShortcut: 'حجز موعد',
      clearChat: 'مسح المحادثة',
      floatingLabel: 'المساعد الطبي',
      floatingAria: 'افتح المساعد الطبي',
      welcome:
        'أهلاً بك في شفاء! أنا المساعد الطبي الذكي. أقدر أساعدك تختار التخصص والمستشفى المناسب لحالتك، وأجاوبك على أسئلتك قبل حجز الموعد. تحب تسأل عن إيه النهارده؟',
      loading: 'جاري كتابة الرد...',
      errorFallback: 'تعذر إرسال الرسالة. حاول مرة أخرى.',
      inputPlaceholder: 'اكتب سؤالك عن الأعراض أو المستشفيات...',
      sendAria: 'إرسال',
      quickPrompts: [
        'عندي صداع مستمر، أحجز عند أي تخصص؟',
        'إيه المستشفيات المتاحة في القاهرة؟',
        'أجهز إيه قبل كشف القلب؟',
        'عايز دكتور أطفال في الإسكندرية',
      ],
    },
    profile: {
      defaultPhoneLabel: 'رقم الهاتف الافتراضي للحجوزات',
      savePhone: 'حفظ الرقم',
      saving: 'جاري الحفظ...',
      phoneSaved: 'تم تحديث رقم الهاتف بنجاح.',
      signedOutTitle: 'حسابك في شفاء',
      signedOutSubtitle:
        'سجل دخولك بحساب Google لحفظ مواعيدك الطبية، مزامنة سجل المحادثات مع المساعد الذكي، والوصول إليها من الهاتف أو الكمبيوتر.',
      pwaTitle: 'تحويل الموقع لتطبيق على هاتفك',
      pwaSubtitle:
        'تطبيق شفاء مبني بتقنية PWA، يمكنك تثبيته مباشرة على شاشة هاتفك (أندرويد أو آيفون) ليعمل بملء الشاشة كأي تطبيق أصلي.',
    },
    pwa: {
      installShort: 'تثبيت التطبيق',
      installDownload: 'تنزيل على الهاتف',
      installCardNow: 'تثبيت التطبيق على هاتفك الآن',
      installCardGuide: 'طريقة تنزيل التطبيق على هاتفك',
      modalTitle: 'تثبيت شفاء كتطبيق على هاتفك',
      modalSubtitle: 'افتح التطبيق من الشاشة الرئيسية مباشرة بدون متصفح.',
      iosSteps: [
        'اضغط على أيقونة المشاركة في شريط متصفح Safari.',
        'مرّر لأسفل واختر إضافة إلى الشاشة الرئيسية (Add to Home Screen).',
        'اضغط إضافة وسيظهر تطبيق شفاء بجانب تطبيقاتك.',
      ],
      otherSteps: [
        'افتح الرابط من متصفح Chrome على أندرويد أو Safari على آيفون.',
        'اضغط على قائمة المتصفح (⋮) واختر تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية.',
        'سيعمل التطبيق بملء الشاشة ويدعم التصفح السريع دون انتظار.',
      ],
      gotIt: 'فهمت',
    },
    offline: {
      message: 'لا يوجد اتصال بالإنترنت — يتم عرض البيانات المحفوظة مؤقتاً.',
    },
    errorBoundary: {
      title: 'حدث خطأ غير متوقع',
      subtitle: 'نعتذر عن هذا العطل المؤقت. يرجى إعادة تحميل الصفحة للمتابعة.',
      reload: 'إعادة تحميل الصفحة',
    },
    footer: {
      brandLine: 'شفاء — مواعيد المستشفيات والعيادات',
      emergencyLine: 'للحالات الطارئة في مصر يرجى الاتصال بالإسعاف 123',
    },
  },
  en: {
    brand: 'Shifa',
    pageTitle: 'Shifa — Hospital Appointments',
    langSwitchLabel: 'العربية',
    langSwitchAria: 'التبديل إلى اللغة العربية',
    nav: {
      home: 'Home',
      hospitals: 'Hospitals',
      appointments: 'My Bookings',
      chat: 'Assistant',
      admin: 'Admin',
      profile: 'Profile',
      mainNavAria: 'Main navigation',
    },
    auth: {
      signInGoogle: 'Sign in',
      signInGoogleShort: 'Google Sign-In',
      signInGoogleFull: 'Sign in with Google Email',
      signInToConfirm: 'Sign in with Google to confirm',
      signOut: 'Sign Out',
      signInError: 'Could not sign in with Google. Please try again.',
      close: 'Close',
      defaultUserName: 'Shifa User',
      roleAdmin: 'Administrator (Admin)',
      roleUser: 'User',
    },
    hero: {
      title: 'Hospital appointments, calmly in your hands',
      subtitle:
        'Book your visit at top hospitals and clinics, sync your appointments across devices with Google, and chat with our medical assistant before you go.',
      ctaBook: 'Book an Appointment',
      ctaChat: 'Chat with Assistant',
      imageAlt: 'Bright modern hospital lobby with natural daylight',
    },
    stats: {
      hospitalsValue: '4+',
      hospitalsLabel: 'Accredited hospitals & centers',
      doctorsValue: '12+',
      doctorsLabel: 'Consultants across specialties',
      assistantValue: '24/7',
      assistantLabel: 'AI medical guidance chatbot',
      pwaValue: 'PWA',
      pwaLabel: 'Installable on any phone',
    },
    home: {
      featuredTitle: 'Featured Hospitals',
      featuredSubtitle: 'Choose a hospital and specialist, then reserve your slot in seconds.',
      viewAll: 'View All',
    },
    hospitals: {
      title: 'Hospitals & Clinics Directory',
      subtitle: 'Search by hospital name, city, or medical specialty.',
      searchPlaceholder: 'Search hospital or specialty...',
      noResultsTitle: 'No matching hospitals found',
      noResultsSubtitle: 'Try selecting another specialty or clearing your search.',
      resetFilters: 'Show All Hospitals',
      reviews: 'reviews',
      emergency24h: '24/7 Emergency',
      startingFrom: 'Consultation from',
      currency: 'EGP',
      bookNow: 'Book Now',
      yearsExp: (years) => `${years} yrs exp`,
    },
    booking: {
      stepDepartment: '1. Select Specialty',
      stepDoctor: '2. Select Doctor',
      stepDate: '3. Select Date',
      stepTime: '4. Select Time',
      stepPatient: '5. Patient Details',
      patientNameLabel: 'Full Name',
      patientNamePlaceholder: 'e.g., Ahmed Mohamed Ali',
      patientPhoneLabel: 'Phone Number',
      patientPhonePlaceholder: '01012345678',
      notesLabel: 'Notes for Doctor (optional)',
      notesPlaceholder: 'Brief symptoms or questions before your visit...',
      clinicFee: 'Hospital Consultation Fee',
      confirmButton: 'Confirm & Save Booking',
      submitting: 'Confirming booking...',
      successTitle: 'Appointment Confirmed',
      successMessage: (doctor, date, time) =>
        `Your appointment with ${doctor} on ${date} at ${time} has been saved.`,
      errorSignIn: 'Please sign in with Google first to confirm your booking.',
      errorName: 'Please enter the patient’s full name.',
      errorPhone: 'Please enter a valid contact phone number.',
      errorSelection: 'Please select a doctor and available time slot.',
      errorSave: 'Could not save appointment. Please check your connection and try again.',
      closeAria: 'Close',
      today: 'Today',
      tomorrow: 'Tomorrow',
    },
    status: {
      confirmed: 'Confirmed',
      cancelled: 'Cancelled',
      completed: 'Completed',
      all: 'All',
      confirmedPlural: 'Confirmed',
      cancelledPlural: 'Cancelled',
    },
    appointments: {
      title: 'My Bookings',
      totalPrefix: 'Total saved bookings:',
      loading: 'Loading your appointments...',
      emptyTitle: 'No appointments in this list yet',
      emptySubtitle: 'Browse hospitals and doctors to book your next visit in under a minute.',
      browseButton: 'Browse Hospitals',
      feeLabel: 'Fee',
      notesPrefix: 'Notes:',
      patientPrefix: 'Patient:',
      cancelButton: 'Cancel Booking',
      cancelling: 'Cancelling...',
      signedOutTitle: 'Keep all your medical bookings in one place',
      signedOutSubtitle:
        'Sign in with your Google email to save your hospital appointments and access them from any device.',
    },
    admin: {
      kicker: 'Administrator Dashboard',
      title: 'Manage Bookings & Users',
      tabAppointments: 'All Bookings',
      tabUsers: 'Users',
      statTotal: 'Total Bookings',
      statConfirmed: 'Confirmed',
      statCompleted: 'Completed',
      statUsers: 'Registered Users',
      loading: 'Loading bookings...',
      empty: 'No bookings match this filter right now.',
      doctorPrefix: 'Doctor:',
      markCompleted: 'Mark Completed',
      reconfirm: 'Reconfirm',
      cancel: 'Cancel',
      tableName: 'Name',
      tableEmail: 'Email',
      tablePhone: 'Phone',
      tableRole: 'Role',
    },
    chat: {
      title: 'Shifa Medical Assistant',
      subtitle: 'Quick guidance to choose the right specialty and hospital',
      bookShortcut: 'Book',
      clearChat: 'Clear Chat',
      floatingLabel: 'Medical Chat',
      floatingAria: 'Open medical assistant chat',
      welcome:
        'Welcome to Shifa! I’m your medical assistant. I can help you choose the right specialty and hospital for your symptoms, and prepare you before your visit. How can I help today?',
      loading: 'Writing reply...',
      errorFallback: 'Could not send message. Please try again.',
      inputPlaceholder: 'Ask about symptoms, specialties, or hospitals...',
      sendAria: 'Send',
      quickPrompts: [
        'I have a persistent headache, which specialty should I book?',
        'Which hospitals are available in Cairo?',
        'How should I prepare for a cardiology visit?',
        'I need a pediatrician in Alexandria',
      ],
    },
    profile: {
      defaultPhoneLabel: 'Default Phone Number for Bookings',
      savePhone: 'Save Number',
      saving: 'Saving...',
      phoneSaved: 'Phone number updated successfully.',
      signedOutTitle: 'Your Shifa Account',
      signedOutSubtitle:
        'Sign in with Google to save your hospital appointments, sync your assistant chat history, and access them on phone or desktop.',
      pwaTitle: 'Install as a Mobile App',
      pwaSubtitle:
        'Shifa is a Progressive Web App (PWA). Install it directly on your Android or iPhone home screen to use it full-screen like a native app.',
    },
    pwa: {
      installShort: 'Install App',
      installDownload: 'Get on Phone',
      installCardNow: 'Install App on Your Phone Now',
      installCardGuide: 'How to Install on Your Phone',
      modalTitle: 'Install Shifa on Your Phone',
      modalSubtitle: 'Launch directly from your home screen without opening a browser.',
      iosSteps: [
        'Tap the Share button in the Safari toolbar.',
        'Scroll down and choose Add to Home Screen.',
        'Tap Add and Shifa will appear next to your apps.',
      ],
      otherSteps: [
        'Open this link in Chrome on Android or Safari on iPhone.',
        'Tap the browser menu (⋮) and choose Install app or Add to Home screen.',
        'Shifa will run full-screen for fast one-tap access.',
      ],
      gotIt: 'Got it',
    },
    offline: {
      message: 'You are offline — showing cached data.',
    },
    errorBoundary: {
      title: 'Something went wrong',
      subtitle: 'Sorry for the interruption. Please reload the page to continue.',
      reload: 'Reload Page',
    },
    footer: {
      brandLine: 'Shifa — Hospital & Clinic Appointments',
      emergencyLine: 'For medical emergencies in Egypt, call 123',
    },
  },
};
