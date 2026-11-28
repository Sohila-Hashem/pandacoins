import { createContext, useCallback, useContext, useEffect, type ReactNode } from "react";
import { ar } from "date-fns/locale/ar";
import { enUS } from "date-fns/locale/en-US";
import { format } from "date-fns";

export const DEFAULT_LOCALE = "en";
export const SUPPORTED_LOCALES = ["en", "ar"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

type LocaleConfig = {
    intlLocale: string;
    dateFnsLocale: typeof enUS | typeof ar;
    direction: "ltr" | "rtl";
};

const localeConfigs: Record<Locale, LocaleConfig> = {
    en: {
        intlLocale: "en-US",
        dateFnsLocale: enUS,
        direction: "ltr",
    },
    ar: {
        intlLocale: "ar-EG",
        dateFnsLocale: ar,
        direction: "rtl",
    },
};

export function getLocaleConfig(locale: Locale): LocaleConfig {
    return localeConfigs[locale];
}

export function getDateFnsLocale(locale: Locale) {
    return getLocaleConfig(locale).dateFnsLocale;
}

export function getTextDirection(locale: Locale): "ltr" | "rtl" {
    return getLocaleConfig(locale).direction;
}

const messages = {
    en: {
        language: "Language",
        english: "English",
        arabic: "Arabic",
        customization: "Customization",
        openCustomization: "Open customization",
        customizationDescription: "Personalize your dashboard experience and currency settings.",
        visualTheme: "Visual Theme",
        light: "Light",
        dark: "Dark",
        system: "System",
        primaryCurrency: "Primary Currency",
        saveAutomatically: "Changes are saved automatically to your device.",
        yourPersonalFinanceCompanion: "Your Personal Finance Companion",
        heroTitleBefore: "Where Did Your",
        heroTitleHighlight: "Money",
        heroTitleAfter: "Go?",
        heroDescription: "Track every coin, discover hidden spending patterns, and take full control of your financial future. Simple, private, and always on your side.",
        startTrackingNow: "Start Tracking Now",
        exploreFeatures: "Explore Features",
        zeroTracking: "Zero Tracking",
        offlineFirst: "Offline First",
        smartInsights: "Smart Insights",
        extremeSimplicity: "Extreme Simplicity",
        extremeSimplicityDescription: "Designed for speed and ease of use. Track your expenses in seconds with zero friction.",
        noAccountNeeded: "No Account Needed",
        noAccountNeededDescription: "Start tracking immediately with no sign-up, Get started in seconds.",
        completelyFree: "100% Free",
        completelyFreeDescription: "No hidden fees, no subscriptions, and no ads. Every single feature is completely free.",
        privacyFirst: "Privacy First",
        privacyFirstDescription: "Your financial data stays on your device. We don't track or sell your information.",
        straightToPoint: "Straight to the Point",
        straightToPointDescription: "Text-based, human-readable analytics. No complex charts—just clear summaries of your spending.",
        fullyCustomizable: "Fully Customizable",
        fullyCustomizableDescription: "Track in any currency and organize your spending with custom categories that fit your lifestyle.",
        offlineSupport: "Offline Support",
        offlineSupportDescription: "Install it as a PWA and use it seamlessly without an internet connection. Your data stays with you, always.",
        trendComparison: "Trend Comparison",
        trendComparisonDescription: "Compare months with a single click. Understand how your habits evolve over time.",
        localSovereignty: "Local Sovereignty",
        localSovereigntyDescription: "Export and import your data anytime. You are the master of your records.",
        masterMoneyWith: "Master Your Money with",
        simplicity: "Simplicity",
        featureIntro: "PandaCoins provides the tools you need to track, analyze, and optimize your spending with zero friction.",
        management: "Management",
        recordTransactions: "Record your transactions.",
        transactions: "Transactions",
        reviewSpending: "Review your spending history.",
        financialInsights: "Financial Insights",
        insightsDescription: "Detailed breakdown and intelligent comparisons.",
        expenseAdded: "Expense added successfully!",
        expenseUpdated: "Expense updated successfully!",
        expenseDeleted: "Expense deleted successfully!",
        expenses: "Expenses",
        month: "Month:",
        category: "Category:",
        categoryHeader: "Category",
        all: "All",
        allCategories: "All Categories",
        noExpensesFound: "No expenses found",
        addFirstExpense: "Start by adding your first expense to see it here!",
        date: "Date",
        description: "Description",
        amount: "Amount",
        actions: "Actions",
        transactionCount: "{count} transactions",
        transactionCountSingular: "{count} transaction",
        total: "Total:",
        previousPage: "Previous page",
        nextPage: "Next page",
        previous: "Previous",
        next: "Next",
        deleteExpense: "Delete Expense",
        editExpense: "Edit Expense",
        confirmDeleteExpense: "Are you sure you want to delete this expense? This action cannot be undone.",
        cancel: "Cancel",
        delete: "Delete",
        pickDate: "Pick a date",
        addExpense: "Add Expense",
        updateExpense: "Update Expense",
        coffeePlaceholder: "Coffee at local cafe",
        myCategories: "My Categories",
        manageCategories: "Manage your custom categories",
        noCustomCategories: "No custom categories yet",
        addCategoryHint: 'Use the "+" button above to start organizing your spending.',
        countTotal: "Total: {count}",
        save: "Save",
        saveCategoryName: "Save category name",
        cancelEditing: "Cancel editing",
        rename: "Rename",
        editCategory: "Edit {name} category",
        deleteCategory: "Delete {name} category",
        categoryNameEmpty: "Category name cannot be empty.",
        categoryAlreadyExists: "Category already exists.",
        addCustomCategory: "Add custom category",
        newCategory: "New Category",
        createCustomCategory: "Create a custom category for your expenses.",
        categoryPlaceholder: "e.g. Hobbies",
        addCategory: "Add Category",
        deleteCategoryTitle: "Delete Category",
        confirmDeleteCategory: 'Are you sure you want to delete "{name}"?',
        deleteCategoryWarning: "This will NOT affect any existing expenses that use this category.",
        presetCategories: "Preset Categories",
        selectCategory: "Select category",
        selectMonth: "Select a month",
        noExpensesYet: "No expenses yet",
        monthlyReport: "Monthly Report",
        monthlyReportDescription: "Get a detailed breakdown of your spending for the selected month.",
        generate: "Generate",
        analyzingSpending: "Analyzing your spending patterns...",
        clickGenerateReport: 'Click "Generate" to see your monthly insights ✨',
        monthlyComparison: "Monthly Comparison",
        comparisonReport: "Comparison Report",
        compareMonths: "Compare Months",
        compareDescription: "Compare your selected month with the previous month",
        compare: "Compare",
        crunchingNumbers: "Crunching the numbers...",
        clickCompare: 'Click "Compare" to see how this month stacks up against the previous one 📊',
        importCsv: "Import CSV",
        exportCsv: "Export CSV",
        uploadCsv: "Upload expenses from a CSV file",
        downloadCsv: "Download your expenses as CSV",
        preparingExport: "Preparing your export...",
        exportSuccess: "Expenses exported successfully!",
        noExpensesToExport: "No expenses found to export.",
        importingFile: "Importing {name}...",
        importComplete: "Import complete!",
        importSummary: "Added {count} expenses. {skipped}",
        skippedRows: "Skipped {count} invalid rows.",
        importFailed: "Import failed",
        unexpectedImportError: "An unexpected error occurred during import.",
        confirmExport: "Confirm Export",
        exportDescription: "You are about to export {count} transactions to a CSV file.",
        exportNow: "Export Now",
        importExpenses: "Import Expenses",
        importDescription: "Configure how you want to import data from",
        importMode: "Import Mode",
        merge: "Merge",
        mergeDescription: "Combine current & new",
        overwrite: "Overwrite",
        overwriteDescription: "Replace all current",
        disableAutoAddCategories: "Disable auto-add missing categories",
        enableAutoAddCategories: "Enable auto-add missing categories",
        autoAddCategories: "Auto-add missing categories",
        createMissingCategories: "Create custom categories if they don't exist",
        startImport: "Start Import",
        privacyFooter: "Your transparency and privacy are our top priorities. Your data is stored locally in your browser and never leaves your device.",
        allRightsReserved: "All rights reserved.",
        beta: "Beta",
        new: "New",
        pro: "Pro",
        free: "Free",
        comingSoon: "Coming Soon",
        close: "Close",
        currency: "Currency",
        expensesDescriptionRequired: "Description is required",
        descriptionTooLong: "Description must be less than 200 characters",
        amountRequired: "Amount is required",
        amountTooSmall: "Amount must be at least 0.1",
        amountTooLarge: "Amount is too large",
        dateRequired: "Date is required",
        categoryRequired: "Category is required",
        failedLoadCategories: "Failed to load custom categories",
        failedAddCategory: "Failed to add category",
        categoryAdded: "Category added!",
        failedDeleteCategory: "Failed to delete category",
        categoryDeleted: "Category deleted!",
        failedUpdateCategory: "Failed to update category",
        categoryUpdated: "Category updated!",
        failedExportExpenses: "Failed to export expenses.",
        failedImportExpenses: "Failed to import expenses.",
        noExpensesToExportWorker: "No expenses to export.",
        tryAgainLater: "Something went wrong. Please try again later.",
        categoryFood: "Food",
        categoryTransport: "Transport",
        categoryUtilities: "Utilities",
        categoryEntertainment: "Entertainment",
        categoryHealth: "Health",
        categoryWearables: "Wearables",
        categoryTravel: "Travel",
        categorySubscriptions: "Subscriptions",
        categorySelfCare: "Self Care",
        categoryGifts: "Gifts",
        categoryMedical: "Medical",
        categoryEducation: "Education",
        categoryInstallments: "Installments",
        categoryDebtPayment: "Debt Payment",
        categoryWithdrawals: "Withdrawals",
        categoryBills: "Bills",
        categoryDonations: "Donations",
        categoryBankFees: "Bank Fees",
        categoryFees: "Fees",
        categoryInvestments: "Investments",
        categorySavings: "Savings",
        categoryLoans: "Loans",
        categoryTaxes: "Taxes",
        categoryInsurance: "Insurance",
        categoryTransfers: "Transfers",
        categoryOther: "Other",
    },
    ar: {
        language: "اللغة",
        english: "الإنجليزية",
        arabic: "العربية",
        customization: "التخصيص",
        openCustomization: "فتح التخصيص",
        customizationDescription: "خصص لوحة التحكم وإعدادات العملة.",
        visualTheme: "المظهر",
        light: "فاتح",
        dark: "داكن",
        system: "النظام",
        primaryCurrency: "العملة الأساسية",
        saveAutomatically: "يتم حفظ التغييرات تلقائيًا على جهازك.",
        yourPersonalFinanceCompanion: "رفيقك لإدارة أموالك",
        heroTitleBefore: "أين ذهبت",
        heroTitleHighlight: "أموالك",
        heroTitleAfter: "؟",
        heroDescription: "سجّل كل مصروف، واكتشف أنماط إنفاقك، وتحكم بمستقبلك المالي. تطبيق بسيط وخاص، إلى جانبك دائمًا.",
        startTrackingNow: "ابدأ التتبع الآن",
        exploreFeatures: "اكتشف المزايا",
        zeroTracking: "بلا تتبع",
        offlineFirst: "يعمل دون اتصال",
        smartInsights: "رؤى ذكية",
        extremeSimplicity: "بساطة تامة",
        extremeSimplicityDescription: "صُمم للسرعة وسهولة الاستخدام. سجّل نفقاتك خلال ثوانٍ وبكل سهولة.",
        noAccountNeeded: "لا حاجة إلى حساب",
        noAccountNeededDescription: "ابدأ بتتبع نفقاتك فورًا دون تسجيل. انطلق خلال ثوانٍ.",
        completelyFree: "مجاني بالكامل",
        completelyFreeDescription: "دون رسوم خفية أو اشتراكات أو إعلانات. جميع المزايا مجانية تمامًا.",
        privacyFirst: "الخصوصية أولًا",
        privacyFirstDescription: "تبقى بياناتك المالية على جهازك. لا نتتبع معلوماتك ولا نبيعها.",
        straightToPoint: "واضح ومباشر",
        straightToPointDescription: "تحليلات نصية سهلة الفهم. لا رسوم معقدة، بل ملخصات واضحة لنفقاتك.",
        fullyCustomizable: "قابل للتخصيص",
        fullyCustomizableDescription: "تتبّع نفقاتك بأي عملة ونظمها ضمن فئات تناسب أسلوب حياتك.",
        offlineSupport: "دعم العمل دون اتصال",
        offlineSupportDescription: "ثبّت التطبيق واستخدمه دون إنترنت. تبقى بياناتك معك دائمًا.",
        trendComparison: "مقارنة الاتجاهات",
        trendComparisonDescription: "قارن بين الأشهر بنقرة واحدة وتعرّف على تغير عاداتك بمرور الوقت.",
        localSovereignty: "بياناتك ملكك",
        localSovereigntyDescription: "صدّر بياناتك واستوردها في أي وقت. سجلاتك تحت سيطرتك.",
        masterMoneyWith: "تحكم بأموالك بكل",
        simplicity: "بساطة",
        featureIntro: "يمنحك PandaCoins الأدوات اللازمة لتتبع نفقاتك وتحليلها وتحسينها بسهولة.",
        management: "إدارة النفقات",
        recordTransactions: "سجّل معاملاتك.",
        transactions: "المعاملات",
        reviewSpending: "راجع سجل نفقاتك.",
        financialInsights: "رؤى مالية",
        insightsDescription: "تحليل مفصل ومقارنات ذكية.",
        expenseAdded: "تمت إضافة النفقة بنجاح!",
        expenseUpdated: "تم تحديث النفقة بنجاح!",
        expenseDeleted: "تم حذف النفقة بنجاح!",
        expenses: "النفقات",
        month: "الشهر:",
        category: "الفئة:",
        categoryHeader: "الفئة",
        all: "الكل",
        allCategories: "كل الفئات",
        noExpensesFound: "لم يتم العثور على نفقات",
        addFirstExpense: "أضف نفقتك الأولى لتظهر هنا!",
        date: "التاريخ",
        description: "الوصف",
        amount: "المبلغ",
        actions: "الإجراءات",
        transactionCount: "{count} معاملات",
        transactionCountSingular: "معاملة واحدة",
        total: "الإجمالي:",
        previousPage: "الصفحة السابقة",
        nextPage: "الصفحة التالية",
        previous: "السابق",
        next: "التالي",
        deleteExpense: "حذف النفقة",
        editExpense: "تعديل النفقة",
        confirmDeleteExpense: "هل أنت متأكد من حذف هذه النفقة؟ لا يمكن التراجع عن هذا الإجراء.",
        cancel: "إلغاء",
        delete: "حذف",
        pickDate: "اختر تاريخًا",
        addExpense: "إضافة نفقة",
        updateExpense: "تحديث النفقة",
        coffeePlaceholder: "قهوة من مقهى محلي",
        myCategories: "فئاتي",
        manageCategories: "أدر فئاتك المخصصة",
        noCustomCategories: "لا توجد فئات مخصصة بعد",
        addCategoryHint: 'استخدم زر "+" أعلاه لتنظيم نفقاتك.',
        countTotal: "الإجمالي: {count}",
        save: "حفظ",
        saveCategoryName: "حفظ اسم الفئة",
        cancelEditing: "إلغاء التعديل",
        rename: "إعادة تسمية",
        editCategory: "تعديل فئة {name}",
        deleteCategory: "حذف فئة {name}",
        categoryNameEmpty: "يجب إدخال اسم للفئة.",
        categoryAlreadyExists: "هذه الفئة موجودة بالفعل.",
        addCustomCategory: "إضافة فئة مخصصة",
        newCategory: "فئة جديدة",
        createCustomCategory: "أنشئ فئة مخصصة لنفقاتك.",
        categoryPlaceholder: "مثال: الهوايات",
        addCategory: "إضافة فئة",
        deleteCategoryTitle: "حذف الفئة",
        confirmDeleteCategory: 'هل أنت متأكد من حذف "{name}"؟',
        deleteCategoryWarning: "لن يؤثر هذا في النفقات الحالية التي تستخدم هذه الفئة.",
        presetCategories: "الفئات الجاهزة",
        selectCategory: "اختر فئة",
        selectMonth: "اختر شهرًا",
        noExpensesYet: "لا توجد نفقات بعد",
        monthlyReport: "التقرير الشهري",
        monthlyReportDescription: "احصل على تحليل مفصل لنفقات الشهر المحدد.",
        generate: "إنشاء",
        analyzingSpending: "جارٍ تحليل أنماط إنفاقك...",
        clickGenerateReport: 'انقر على "إنشاء" للاطلاع على ملخص الشهر ✨',
        monthlyComparison: "مقارنة شهرية",
        comparisonReport: "تقرير المقارنة",
        compareMonths: "مقارنة الأشهر",
        compareDescription: "قارن الشهر المحدد بالشهر السابق",
        compare: "مقارنة",
        crunchingNumbers: "جارٍ تحليل الأرقام...",
        clickCompare: 'انقر على "مقارنة" لمعرفة الفرق عن الشهر السابق 📊',
        importCsv: "استيراد CSV",
        exportCsv: "تصدير CSV",
        uploadCsv: "ارفع نفقاتك من ملف CSV",
        downloadCsv: "نزّل نفقاتك بصيغة CSV",
        preparingExport: "جارٍ تجهيز التصدير...",
        exportSuccess: "تم تصدير النفقات بنجاح!",
        noExpensesToExport: "لا توجد نفقات لتصديرها.",
        importingFile: "جارٍ استيراد {name}...",
        importComplete: "اكتمل الاستيراد!",
        importSummary: "تمت إضافة {count} نفقات. {skipped}",
        skippedRows: "تم تخطي {count} صفوف غير صالحة.",
        importFailed: "فشل الاستيراد",
        unexpectedImportError: "حدث خطأ غير متوقع أثناء الاستيراد.",
        confirmExport: "تأكيد التصدير",
        exportDescription: "أنت على وشك تصدير {count} معاملة إلى ملف CSV.",
        exportNow: "تصدير الآن",
        importExpenses: "استيراد النفقات",
        importDescription: "اختر طريقة استيراد البيانات من",
        importMode: "طريقة الاستيراد",
        merge: "دمج",
        mergeDescription: "ضم البيانات الحالية والجديدة",
        overwrite: "استبدال",
        overwriteDescription: "استبدال جميع البيانات الحالية",
        disableAutoAddCategories: "إيقاف الإضافة التلقائية للفئات الناقصة",
        enableAutoAddCategories: "تفعيل الإضافة التلقائية للفئات الناقصة",
        autoAddCategories: "إضافة الفئات الناقصة تلقائيًا",
        createMissingCategories: "أنشئ فئات مخصصة عند عدم وجودها",
        startImport: "بدء الاستيراد",
        privacyFooter: "خصوصيتك وشفافيتك من أولوياتنا. تُحفظ بياناتك محليًا في متصفحك ولا تغادر جهازك.",
        allRightsReserved: "جميع الحقوق محفوظة.",
        beta: "تجريبي",
        new: "جديد",
        pro: "احترافي",
        free: "مجاني",
        comingSoon: "قريبًا",
        close: "إغلاق",
        currency: "العملة",
        expensesDescriptionRequired: "الوصف مطلوب",
        descriptionTooLong: "يجب ألا يتجاوز الوصف 200 حرف",
        amountRequired: "المبلغ مطلوب",
        amountTooSmall: "يجب ألا يقل المبلغ عن 0.1",
        amountTooLarge: "المبلغ كبير جدًا",
        dateRequired: "التاريخ مطلوب",
        categoryRequired: "الفئة مطلوبة",
        failedLoadCategories: "تعذر تحميل الفئات المخصصة",
        failedAddCategory: "تعذرت إضافة الفئة",
        categoryAdded: "تمت إضافة الفئة!",
        failedDeleteCategory: "تعذر حذف الفئة",
        categoryDeleted: "تم حذف الفئة!",
        failedUpdateCategory: "تعذر تحديث الفئة",
        categoryUpdated: "تم تحديث الفئة!",
        failedExportExpenses: "تعذر تصدير النفقات.",
        failedImportExpenses: "تعذر استيراد النفقات.",
        noExpensesToExportWorker: "لا توجد نفقات لتصديرها.",
        tryAgainLater: "حدث خطأ ما. يُرجى المحاولة مرة أخرى لاحقًا.",
        categoryFood: "الطعام",
        categoryTransport: "المواصلات",
        categoryUtilities: "الخدمات",
        categoryEntertainment: "الترفيه",
        categoryHealth: "الصحة",
        categoryWearables: "الملابس والإكسسوارات",
        categoryTravel: "السفر",
        categorySubscriptions: "الاشتراكات",
        categorySelfCare: "العناية الشخصية",
        categoryGifts: "الهدايا",
        categoryMedical: "الرعاية الطبية",
        categoryEducation: "التعليم",
        categoryInstallments: "الأقساط",
        categoryDebtPayment: "سداد الديون",
        categoryWithdrawals: "السحب النقدي",
        categoryBills: "الفواتير",
        categoryDonations: "التبرعات",
        categoryBankFees: "رسوم مصرفية",
        categoryFees: "الرسوم",
        categoryInvestments: "الاستثمارات",
        categorySavings: "المدخرات",
        categoryLoans: "القروض",
        categoryTaxes: "الضرائب",
        categoryInsurance: "التأمين",
        categoryTransfers: "التحويلات",
        categoryOther: "أخرى",
    },
} as const;

export type MessageKey = keyof typeof messages.en;

const errorMessageKeys: Record<string, MessageKey> = {
    "Category name cannot be empty.": "categoryNameEmpty",
    "Category already exists.": "categoryAlreadyExists",
    "Failed to load custom categories": "failedLoadCategories",
    "Failed to load custom categories.": "failedLoadCategories",
    "Failed to add category": "failedAddCategory",
    "Failed to add category.": "failedAddCategory",
    "Failed to delete category": "failedDeleteCategory",
    "Failed to delete category.": "failedDeleteCategory",
    "Failed to update category": "failedUpdateCategory",
    "Failed to update category.": "failedUpdateCategory",
    "Failed to export expenses.": "failedExportExpenses",
    "Failed to import expenses.": "failedImportExpenses",
    "No expenses to export.": "noExpensesToExportWorker",
    "Something went wrong. Please try again later.": "tryAgainLater",
    "Import failed": "importFailed",
    "An unexpected error occurred during import.": "unexpectedImportError",
};

const localeContext = createContext<Locale>("en");

export function isLocale(value: string): value is Locale {
    return SUPPORTED_LOCALES.some((locale) => locale === value);
}

export function getIntlLocale(locale: Locale): string {
    return getLocaleConfig(locale).intlLocale;
}

export function getTranslatedCategory(category: string, locale: Locale): string {
    const categoryKey = `category${category.replaceAll(/[^a-zA-Z]/g, "")}` as MessageKey;
    return categoryKey in messages[locale] ? messages[locale][categoryKey] : category;
}

export function setLastUsedLocale(locale: Locale): void {
    if (typeof document === "undefined") {
        return;
    }
    document.cookie = `locale=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

export function getLastUsedLocale(): Locale {
    if (typeof document === "undefined") {
        return DEFAULT_LOCALE;
    }
    const savedLocale = document.cookie
        .split("; ")
        .find((cookie) => cookie.startsWith("locale="))
        ?.slice("locale=".length);

    return savedLocale && isLocale(savedLocale) ? savedLocale : DEFAULT_LOCALE;
}

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
    useEffect(() => {
        document.documentElement.lang = locale;
        document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
        document.title = locale === "ar"
            ? "PandaCoins - متتبع النفقات"
            : "PandaCoins - Expense Tracker";
        const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
        if (description) {
            description.content = locale === "ar"
                ? "تتبّع نفقاتك اليومية واكتشف أنماط إنفاقك مع تطبيق بسيط يحافظ على خصوصيتك."
                : "Track your daily expenses, visualize spending habits, and gain insights into where your money goes with this simple, local-first expense tracker.";
        }
    }, [locale]);

    return <localeContext.Provider value={locale}>{children}</localeContext.Provider>;
}

export function useI18n() {
    const locale = useContext(localeContext);
    const localeMessages = messages[locale];

    const t = useCallback((key: MessageKey, values?: Record<string, string | number>) => {
        let value: string = localeMessages[key];
        if (values) {
            for (const [name, replacement] of Object.entries(values)) {
                value = value.replaceAll(`{${name}}`, String(replacement));
            }
        }
        return value;
    }, [localeMessages]);

    const dateFnsLocale = locale === "ar" ? ar : enUS;
    const formatDate = (date: Date, pattern: string) =>
        format(date, pattern, { locale: dateFnsLocale });

    const formatNumber = (value: number, options?: Intl.NumberFormatOptions) =>
        new Intl.NumberFormat(getIntlLocale(locale), options).format(value);

    const translateCategory = (category: string) => getTranslatedCategory(category, locale);
    const localizeError = (message: string | undefined, fallbackKey: MessageKey) =>
        message ? (errorMessageKeys[message] ? t(errorMessageKeys[message]) : message) : t(fallbackKey);

    return { locale, t, dateFnsLocale, formatDate, formatNumber, translateCategory, localizeError };
}
