import { createContext, useContext, useEffect, useState } from "react";

const LanguageContext = createContext();

const translations = {
  en: {
    // General
    appName: "Thabet",
    appTagline: "Learn smarter. Study better.",
    english: "English",
    arabic: "العربية",

    // Landing
    home: "Home",
    features: "Features",
    howItWorks: "How it works",
    about: "About",
    login: "Login",
    register: "Get Started",
    heroBadge: "AI-powered learning platform",
    heroTitle: "Turn your lectures into",
    heroHighlight: "smart study tools.",
    heroDescription:
      "Upload your lectures and study materials. Thabet uses AI to create summaries, flashcards, and practice questions to help you study more effectively.",
    startLearning: "Start Learning",
    exploreFeatures: "Explore Features",
    trustedBy: "Built for modern students",
    smartLearning: "Smart Learning",
    smartLearningText:
      "Transform long lectures into simple, organized study materials.",
    aiSummaries: "AI Summaries",
    aiSummariesText:
      "Get concise summaries of your educational materials in seconds.",
    flashcards: "Smart Flashcards",
    flashcardsText:
      "Automatically generate flashcards and review them efficiently.",
    practiceQuestions: "Practice Questions",
    practiceQuestionsText:
      "Test your understanding with AI-generated practice questions.",
    progressTracking: "Progress Tracking",
    progressTrackingText:
      "Track your study performance and understand where you need improvement.",
    readyToStudy: "Ready to study smarter?",
    readyToStudyText:
      "Upload your first lecture and let Thabet turn it into an intelligent study experience.",
    getStartedFree: "Get Started Free",
    footerText: "AI-powered learning for students.",

    // Auth
    welcomeBack: "Welcome back",
    loginSubtitle: "Sign in to continue your learning journey.",
    email: "Email address",
    password: "Password",
    rememberMe: "Remember me",
    forgotPassword: "Forgot password?",
    signIn: "Sign In",
    noAccount: "Don't have an account?",
    createAccount: "Create account",

    createYourAccount: "Create your account",
    registerSubtitle: "Start your smarter learning journey with Thabet.",
    fullName: "Full name",
    confirmPassword: "Confirm password",
    agreeTerms: "I agree to the Terms of Service and Privacy Policy",
    createAccountButton: "Create Account",
    alreadyAccount: "Already have an account?",
    signInHere: "Sign in here",

    // Dashboard
    dashboard: "Dashboard",
    overview: "Overview",
    materials: "Study Materials",
    uploadMaterial: "Upload Material",
    summaries: "Summaries",
    flashcardsNav: "Flashcards",
    studyFlashcards: "Study Flashcards",
    bookmarks: "Bookmarks",
    practice: "Practice",
    quizzes: "Quizzes",
    analytics: "Analytics",
    progress: "Progress",
    account: "Account",
    profile: "Profile",
    notifications: "Notifications",
    settings: "Settings",
    logout: "Logout",

    goodMorning: "Good morning",
    readyToLearn: "Ready to continue learning?",
    studyStreak: "Study Streak",
    days: "days",
    studyMaterials: "Study Materials",
    generatedFlashcards: "Flashcards",
    quizzesCompleted: "Quizzes Completed",
    averageScore: "Average Score",
    recentMaterials: "Recent Materials",
    viewAll: "View all",
    quickActions: "Quick Actions",
    uploadLecture: "Upload Lecture",
    createFlashcards: "Create Flashcards",
    takeQuiz: "Take a Quiz",
    recentActivity: "Recent Activity",
    continueLearning: "Continue Learning",
    noMaterials: "No materials yet",
    uploadFirst: "Upload your first lecture to get started.",
    howStatsCalculated: "How are these statistics calculated?", studyTextOptional: "Supplemental study notes (optional)", pasteStudyText: "Paste lecture text here to enable summary and flashcard creation…", noAutomaticExtraction: "Optional notes are appended only after text is successfully extracted from the file.", fileSizeLimit: "70 MB maximum (PDF/PPTX)", textExtractionNote: "Summary, flashcard, and practice-question workflows use text extracted from the uploaded PDF/PPTX. Scanned PDFs may need OCR, which is not enabled.", selfCheckDescription: "Use saved flashcards for a self-check. Your score reflects cards you mark as known.", chooseDeck: "Choose a deck", startSelfCheck: "Start self-check", cardLabel: "Card", answerLabel: "Answer", questionLabel: "Question", tapToReveal: "Tap to reveal or hide", previous: "Previous", next: "Next", selfCheckComplete: "Self-check complete", markedKnown: "marked as known", savingResult: "Saving result…", resultSaved: "Result saved to your learning progress.", resultSaveFailed: "Result could not be saved.", knewIt: "I knew it", needReview: "Need to review", revealAnswer: "Reveal answer", studyNotes: "Study notes", profileHelp: "Manage your student profile.", settingsHelp: "Personalize your learning experience.", savedCardsHint: "Cards appear here when saved with bookmarked enabled.", noBookmarkedCards: "No bookmarked cards yet", summariesGenerated: "Summaries generated", bookmarksEmpty: "No bookmarked cards yet", flashcardsCreated: "Flashcards created", learningStatistics: "Learning statistics", dashboardLoadError: "We couldn't load your dashboard data.", materialDeleteError: "The material could not be deleted.", retry: "Retry", notAvailable: "Not available", weeklyActivity: "Activity this week", recentMaterialsDescription: "Your latest uploaded study materials", untitledMaterial: "Untitled material", openMaterial: "Open", generateResources: "Study resources", deleteMaterial: "Delete", deleting: "Deleting…", status_uploaded: "Uploaded", status_processing: "Processing", status_processed: "Processed", status_completed: "Completed", status_failed: "Failed", weeklyActivityDescription: "Recorded study activity over the last seven days", weeklyActivityChartLabel: "Activity count for each of the last seven days", activities: "activities", completedQuizAttempts: "Completed quiz attempts", progressBasedOnAttempts: "Progress is calculated from your completed quiz attempts and recorded activity.", noQuizAttemptsYet: "Complete a quiz to start tracking your quiz performance.", viewProgressDetails: "View progress details", student: "Student", takeQuiz: "Take a quiz", uploadSuccess: "Material uploaded successfully", uploadError: "Upload failed. Please try again.", chooseFile: "Choose a PDF or PPTX file", materialName: "Material name", upload: "Upload", uploading: "Uploading…", noSummaries: "No summaries yet", summariesDescription: "Summaries saved to your account appear here.", noFlashcards: "No flashcards yet", noQuizzes: "No completed quizzes yet", profileSaved: "Profile updated", settingsSaved: "Settings saved", save: "Save changes", emailReadOnly: "Email is managed by your sign-in provider.", preferredLanguage: "Preferred language", notificationsSetting: "Study reminders and notifications", themeSetting: "Theme", systemTheme: "System default", lightTheme: "Light", darkTheme: "Dark", activityEmpty: "No recorded activity in the last seven days.", fileType: "File type", uploadDate: "Upload date", processingStatus: "Processing status", generateSummary: "Generate summary", summaryGenerated: "Summary saved", sourceTextMissing: "This material has no extracted text yet. Process the document before generating resources.", summaryGenerationError: "Unable to generate a summary from this material.", summaryTitle: "Summary", saveFlashcards: "Create flashcards", resourceCreated: "Study resource created", profile: "Profile", settings: "Settings", notifications: "Notifications", recentActivity: "Recent activity", openFile: "Open file", deleteConfirm: "Delete this material?", noActivity: "No recent activity yet.", averageOfScoredAttempts: "Average of scored completed attempts", flashcardsCountRule: "Counts cards stored in your saved decks.", materialsCountRule: "Counts uploaded material records, including files still processing.", summaryCountRule: "Counts saved summary records.", quizCountRule: "Counts attempts marked completed.", averageScoreRule: "Mean score across completed attempts that include a numeric score."
  },

  ar: {
    // General
    appName: "ثبت",
    appTagline: "تعلّم بذكاء. ادرس بشكل أفضل.",
    english: "English",
    arabic: "العربية",

    // Landing
    home: "الرئيسية",
    features: "المميزات",
    howItWorks: "كيف يعمل",
    about: "عن ثابت",
    login: "تسجيل الدخول",
    register: "ابدأ الآن",
    heroBadge: "منصة تعليمية مدعومة بالذكاء الاصطناعي",
    heroTitle: "حوّل محاضراتك إلى",
    heroHighlight: "أدوات دراسة ذكية.",
    heroDescription:
      "ارفع محاضراتك وموادك التعليمية، وسيقوم ثابت باستخدام الذكاء الاصطناعي لإنشاء الملخصات والبطاقات التعليمية والأسئلة التدريبية لمساعدتك على الدراسة بشكل أكثر فعالية.",
    startLearning: "ابدأ التعلم",
    exploreFeatures: "اكتشف المميزات",
    trustedBy: "مصمم للطلاب في العصر الحديث",
    smartLearning: "تعلم ذكي",
    smartLearningText:
      "حوّل المحاضرات الطويلة إلى مواد دراسية بسيطة ومنظمة.",
    aiSummaries: "ملخصات بالذكاء الاصطناعي",
    aiSummariesText:
      "احصل على ملخصات مختصرة لموادك التعليمية خلال ثوانٍ.",
    flashcards: "بطاقات تعليمية ذكية",
    flashcardsText:
      "أنشئ بطاقات تعليمية تلقائيًا وراجعها بطريقة فعالة.",
    practiceQuestions: "أسئلة تدريبية",
    practiceQuestionsText:
      "اختبر فهمك من خلال أسئلة تدريبية يتم إنشاؤها بالذكاء الاصطناعي.",
    progressTracking: "متابعة التقدم",
    progressTrackingText:
      "تابع أداءك الدراسي وتعرّف على المواضيع التي تحتاج إلى تحسين.",
    readyToStudy: "مستعد للدراسة بذكاء أكبر؟",
    readyToStudyText:
      "ارفع أول محاضرة لك ودع ثابت يحولها إلى تجربة تعليمية ذكية.",
    getStartedFree: "ابدأ مجانًا",
    footerText: "تعلم مدعوم بالذكاء الاصطناعي للطلاب.",

    // Auth
    welcomeBack: "مرحبًا بعودتك",
    loginSubtitle: "سجّل الدخول لمواصلة رحلة التعلم الخاصة بك.",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    rememberMe: "تذكرني",
    forgotPassword: "هل نسيت كلمة المرور؟",
    signIn: "تسجيل الدخول",
    noAccount: "ليس لديك حساب؟",
    createAccount: "إنشاء حساب",

    createYourAccount: "أنشئ حسابك",
    registerSubtitle: "ابدأ رحلة التعلم الذكية مع ثابت.",
    fullName: "الاسم الكامل",
    confirmPassword: "تأكيد كلمة المرور",
    agreeTerms: "أوافق على شروط الاستخدام وسياسة الخصوصية",
    createAccountButton: "إنشاء الحساب",
    alreadyAccount: "لديك حساب بالفعل؟",
    signInHere: "سجّل الدخول",

    // Dashboard
    dashboard: "لوحة التحكم",
    overview: "نظرة عامة",
    materials: "المواد الدراسية",
    uploadMaterial: "رفع مادة",
    summaries: "الملخصات",
    flashcardsNav: "البطاقات التعليمية",
    studyFlashcards: "دراسة البطاقات",
    bookmarks: "المفضلة",
    practice: "التدريب",
    quizzes: "الاختبارات",
    analytics: "التحليلات",
    progress: "التقدم",
    account: "الحساب",
    profile: "الملف الشخصي",
    notifications: "الإشعارات",
    settings: "الإعدادات",
    logout: "تسجيل الخروج",

    goodMorning: "صباح الخير",
    readyToLearn: "مستعد لمواصلة التعلم؟",
    studyStreak: "سلسلة الدراسة",
    days: "أيام",
    studyMaterials: "المواد الدراسية",
    generatedFlashcards: "البطاقات التعليمية",
    quizzesCompleted: "الاختبارات المكتملة",
    averageScore: "متوسط النتيجة",
    recentMaterials: "أحدث المواد",
    viewAll: "عرض الكل",
    quickActions: "إجراءات سريعة",
    uploadLecture: "رفع محاضرة",
    createFlashcards: "إنشاء بطاقات",
    takeQuiz: "بدء اختبار",
    recentActivity: "النشاط الأخير",
    continueLearning: "متابعة التعلم",
    noMaterials: "لا توجد مواد بعد",
    uploadFirst: "ارفع أول محاضرة للبدء.",
    howStatsCalculated: "كيف تُحسب هذه الإحصاءات؟", studyTextOptional: "ملاحظات دراسية إضافية (اختياري)", pasteStudyText: "أضف ملاحظات دراسية اختيارية إلى النص المستخرج…", noAutomaticExtraction: "تُضاف الملاحظات الاختيارية بعد نجاح استخراج النص من الملف فقط.", fileSizeLimit: "الحد الأقصى 70 ميجابايت (PDF/PPTX)", textExtractionNote: "تعتمد الملخصات والبطاقات والأسئلة التدريبية على النص المستخرج من ملفات PDF وPPTX. قد تحتاج الملفات الممسوحة ضوئيًا إلى OCR، وهو غير مفعّل.", selfCheckDescription: "استخدم البطاقات المحفوظة لاختبار نفسك. تعكس النتيجة البطاقات التي تحدد أنك تعرفها.", chooseDeck: "اختر مجموعة", startSelfCheck: "ابدأ الاختبار الذاتي", cardLabel: "بطاقة", answerLabel: "الإجابة", questionLabel: "السؤال", tapToReveal: "اضغط لإظهار الإجابة أو إخفائها", previous: "السابق", next: "التالي", selfCheckComplete: "اكتمل الاختبار الذاتي", markedKnown: "تم تحديدها كمعروفة", savingResult: "جارٍ حفظ النتيجة…", resultSaved: "تم حفظ النتيجة في تقدمك الدراسي.", resultSaveFailed: "تعذر حفظ النتيجة.", knewIt: "عرفت الإجابة", needReview: "أحتاج إلى المراجعة", revealAnswer: "إظهار الإجابة", studyNotes: "ملاحظات دراسية", profileHelp: "إدارة الملف الشخصي للطالب.", settingsHelp: "خصص تجربة التعلم الخاصة بك.", savedCardsHint: "تظهر البطاقات هنا عند حفظها كعناصر مفضلة.", noBookmarkedCards: "لا توجد بطاقات محفوظة بعد", summariesGenerated: "الملخصات المُنشأة", bookmarksEmpty: "لا توجد بطاقات محفوظة بعد", flashcardsCreated: "البطاقات المُنشأة", learningStatistics: "إحصاءات التعلم", dashboardLoadError: "تعذر تحميل بيانات لوحة التحكم.", materialDeleteError: "تعذر حذف المادة.", retry: "إعادة المحاولة", notAvailable: "غير متاح", weeklyActivity: "نشاط هذا الأسبوع", recentMaterialsDescription: "أحدث المواد الدراسية التي رفعتها", untitledMaterial: "مادة بلا عنوان", openMaterial: "فتح", generateResources: "موارد دراسية", deleteMaterial: "حذف", deleting: "جارٍ الحذف…", status_uploaded: "تم الرفع", status_processing: "قيد المعالجة", status_processed: "تمت المعالجة", status_completed: "مكتمل", status_failed: "فشل", weeklyActivityDescription: "النشاط الدراسي المسجل خلال آخر سبعة أيام", weeklyActivityChartLabel: "عدد الأنشطة في كل يوم من آخر سبعة أيام", activities: "أنشطة", completedQuizAttempts: "محاولات الاختبار المكتملة", progressBasedOnAttempts: "يُحسب التقدم من محاولات الاختبار المكتملة والنشاط المسجل.", noQuizAttemptsYet: "أكمل اختبارًا لبدء تتبع أدائك.", viewProgressDetails: "عرض تفاصيل التقدم", student: "طالب", takeQuiz: "ابدأ اختبارًا", uploadSuccess: "تم رفع المادة بنجاح", uploadError: "فشل الرفع. حاول مرة أخرى.", chooseFile: "اختر ملف PDF أو PPTX", materialName: "اسم المادة", upload: "رفع", uploading: "جارٍ الرفع…", noSummaries: "لا توجد ملخصات بعد", summariesDescription: "ستظهر هنا الملخصات المحفوظة في حسابك.", noFlashcards: "لا توجد بطاقات تعليمية بعد", noQuizzes: "لا توجد اختبارات مكتملة بعد", profileSaved: "تم تحديث الملف الشخصي", settingsSaved: "تم حفظ الإعدادات", save: "حفظ التغييرات", emailReadOnly: "تتم إدارة البريد الإلكتروني من خلال مزود تسجيل الدخول.", preferredLanguage: "اللغة المفضلة", notificationsSetting: "تذكيرات الدراسة والإشعارات", themeSetting: "المظهر", systemTheme: "افتراضي النظام", lightTheme: "فاتح", darkTheme: "داكن", activityEmpty: "لا يوجد نشاط مسجل خلال آخر سبعة أيام.", fileType: "نوع الملف", uploadDate: "تاريخ الرفع", processingStatus: "حالة المعالجة", generateSummary: "إنشاء ملخص", summaryGenerated: "تم حفظ الملخص", sourceTextMissing: "لا يوجد نص مستخرج لهذه المادة بعد. عالج المستند أولًا قبل إنشاء الموارد الدراسية.", summaryGenerationError: "تعذر إنشاء ملخص لهذه المادة.", summaryTitle: "الملخص", saveFlashcards: "إنشاء بطاقات تعليمية", resourceCreated: "تم إنشاء المورد الدراسي", profile: "الملف الشخصي", settings: "الإعدادات", notifications: "الإشعارات", recentActivity: "النشاط الأخير", openFile: "فتح الملف", deleteConfirm: "هل تريد حذف هذه المادة؟", noActivity: "لا يوجد نشاط حديث بعد.", averageOfScoredAttempts: "متوسط المحاولات المكتملة ذات الدرجات", flashcardsCountRule: "يحسب البطاقات المحفوظة في مجموعاتك.", materialsCountRule: "يحسب سجلات المواد المرفوعة، بما فيها الملفات قيد المعالجة.", summaryCountRule: "يحسب سجلات الملخصات المحفوظة.", quizCountRule: "يحسب المحاولات التي حالتها مكتملة.", averageScoreRule: "متوسط درجات المحاولات المكتملة التي تحتوي على درجة رقمية."
  },
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState("en");

  useEffect(() => {
    const savedLanguage = localStorage.getItem("thabet-language");

    if (savedLanguage === "ar" || savedLanguage === "en") {
      setLanguage(savedLanguage);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

    localStorage.setItem("thabet-language", language);
  }, [language]);

  const t = (key) => translations[language][key] || key;

  const toggleLanguage = () => {
    setLanguage((current) => (current === "en" ? "ar" : "en"));
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}