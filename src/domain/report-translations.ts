import { getIntlLocale, type Locale } from "@/i18n";
import { BALANCED_SPENDING_MESSAGE, HIGH_SPENDING_MESSAGE, LOW_SPENDING_MESSAGE, MEDIUM_SPENDING_MESSAGE } from "@/lib/constants";

type PluralForm = Intl.LDMLPluralRule;
type CountForms = Record<PluralForm, (count: string) => string>;
type SpendingLevel = "high" | "medium" | "low" | "balanced";
type ComparisonLevel = "high" | "medium" | "low";

type MonthlyValues = {
    month: string;
    total: string;
    transactions: string;
    dailyAverage: string;
    topCategory: string;
    topAmount: string;
    topPercentage: string;
    spendingMessage: string;
    categories: string;
};

type ComparisonValues = {
    selectedMonth: string;
    previousMonth: string;
    selectedTotal: string;
    previousTotal: string;
    difference: string;
    verdict: string;
    selectedTransactions: string;
    previousTransactions: string;
    transactionVerdict: string;
};

type ReportTranslations = {
    monthly: {
        empty: (month: string) => string;
        template: (values: MonthlyValues) => string;
        category: (category: string, amount: string, percentage: string) => string;
        transactions: CountForms;
        spending: Record<SpendingLevel, string>;
    };
    comparison: {
        empty: string;
        template: (values: ComparisonValues) => string;
        transactions: CountForms;
        noPreviousSpending: string;
        unchanged: string;
        increase: (percentage: string) => string;
        decrease: (percentage: string) => string;
        increases: Record<ComparisonLevel, string>;
        decreases: Record<ComparisonLevel, string>;
        transactionVerdicts: Record<"more" | "fewer" | "same", string>;
    };
};

export const reportTranslations: Record<Locale, ReportTranslations> = {
    en: {
        monthly: {
            empty: (month) => `You didn't record any expenses for ${month}. Either you're living like a hermit or you forgot to track! 🏝️`,
            template: ({ month, total, transactions, dailyAverage, topCategory, topAmount, topPercentage, spendingMessage, categories }) =>
                `📊 **${month} Money Snapshot**\n\nYou spent a total of **${total}** across ${transactions}. That's an average of ${dailyAverage} per day.\n\n🎯 **Where It Went:**\nYour biggest spending category was **${topCategory}** at **${topAmount}** (${topPercentage}% of your total). ${spendingMessage}📈 **Category Breakdown:**\n${categories}`,
            category: (category, amount, percentage) => `• ${category}: ${amount} (${percentage}%)\n`,
            transactions: {
                zero: (count) => `${count} transactions`,
                one: (count) => `${count} transaction`,
                two: (count) => `${count} transactions`,
                few: (count) => `${count} transactions`,
                many: (count) => `${count} transactions`,
                other: (count) => `${count} transactions`,
            },
            spending: {
                high: HIGH_SPENDING_MESSAGE,
                medium: MEDIUM_SPENDING_MESSAGE,
                low: LOW_SPENDING_MESSAGE,
                balanced: BALANCED_SPENDING_MESSAGE,
            },
        },
        comparison: {
            empty: "No data for these months. Time to start tracking! 📝",
            template: ({ selectedMonth, previousMonth, selectedTotal, previousTotal, difference, verdict, selectedTransactions, previousTransactions, transactionVerdict }) =>
                `🔄 **Month Comparison**\n\n**${selectedMonth}** vs **${previousMonth}**\n\n💰 **The Numbers:**\n• This month: ${selectedTotal}\n• Last month: ${previousTotal}\n• Difference: ${difference}\n\n📊 **The Verdict:**\n${verdict}\n\n🧾 **Transaction Count:**\n• This month: ${selectedTransactions}\n• Last month: ${previousTransactions}\n\n${transactionVerdict}\n`,
            transactions: {
                zero: (count) => `${count} expenses`,
                one: (count) => `${count} expense`,
                two: (count) => `${count} expenses`,
                few: (count) => `${count} expenses`,
                many: (count) => `${count} expenses`,
                other: (count) => `${count} expenses`,
            },
            noPreviousSpending: "There was no spending last month, so a percentage change cannot be calculated.",
            unchanged: "Pretty much the same as last month! You're consistent, we'll give you that. 📌",
            increase: (percentage) => `You spent ${percentage}% MORE than last month. `,
            decrease: (percentage) => `You spent ${percentage}% LESS than last month. `,
            increases: {
                high: "Whoa there, big spender! What happened? Did you buy a small island? 🏝️",
                medium: "That's a notable bump. Special occasion or just treating yourself? 🎉",
                low: "A modest increase. Life happens! 🌟",
            },
            decreases: {
                high: "Wow! Major cutbacks or living off ramen? Either way, impressive restraint! 🏆",
                medium: "Nice savings! Your wallet is thanking you. 💚",
                low: "A little less here and there adds up! 🎯",
            },
            transactionVerdicts: {
                more: "More transactions this month! You're either busier or being more diligent with tracking. 📝",
                fewer: "Fewer transactions this month. Consolidating purchases or just a quieter month? 🤔",
                same: "Same number of transactions. Creatures of habit, aren't we? 🔄",
            },
        },
    },
    ar: {
        monthly: {
            empty: (month) => `لم تسجل أي نفقات خلال ${month}. 🏝️`,
            template: ({ month, total, transactions, dailyAverage, topCategory, topAmount, topPercentage, spendingMessage, categories }) =>
                `📊 **ملخص نفقات ${month}**\n\nأنفقت إجمالي **${total}** عبر ${transactions}. ويبلغ متوسط إنفاقك اليومي ${dailyAverage}.\n\n🎯 **أين ذهبت النفقات؟**\nكانت أكبر فئة إنفاق **${topCategory}** بقيمة **${topAmount}** (${topPercentage}٪ من الإجمالي). ${spendingMessage}\n\n📈 **تفصيل الفئات:**\n${categories}`,
            category: (category, amount, percentage) => `• ${category}: ${amount} (${percentage}٪)\n`,
            transactions: {
                zero: (count) => `${count} معاملة`,
                one: (count) => `${count} معاملة`,
                two: (count) => `${count} معاملتين`,
                few: (count) => `${count} معاملات`,
                many: (count) => `${count} معاملة`,
                other: (count) => `${count} معاملة`,
            },
            spending: {
                high: "استحوذت هذه الفئة على حصة كبيرة من إنفاقك.",
                medium: "تشكل هذه الفئة جزءًا ملحوظًا من إنفاقك.",
                low: "تستحوذ هذه الفئة على جزء من ميزانيتك.",
                balanced: "إنفاقك موزع بشكل متوازن على الفئات.",
            },
        },
        comparison: {
            empty: "لا توجد بيانات لهذين الشهرين. ابدأ بتسجيل نفقاتك! 📝",
            template: ({ selectedMonth, previousMonth, selectedTotal, previousTotal, difference, verdict, selectedTransactions, previousTransactions, transactionVerdict }) =>
                `🔄 **مقارنة شهرية**\n\n**${selectedMonth}** مقابل **${previousMonth}**\n\n💰 **الأرقام:**\n• هذا الشهر: ${selectedTotal}\n• الشهر السابق: ${previousTotal}\n• الفرق: ${difference}\n\n📊 **النتيجة:**\n${verdict}\n\n🧾 **عدد المعاملات:**\n• هذا الشهر: ${selectedTransactions}\n• الشهر السابق: ${previousTransactions}\n\n${transactionVerdict}`,
            transactions: {
                zero: (count) => `${count} نفقة`,
                one: (count) => `${count} نفقة`,
                two: (count) => `${count} نفقتان`,
                few: (count) => `${count} نفقات`,
                many: (count) => `${count} نفقة`,
                other: (count) => `${count} نفقة`,
            },
            noPreviousSpending: "لم تسجل إنفاقًا في الشهر السابق، لذا لا يمكن حساب نسبة التغير.",
            unchanged: "لم يتغير الإنفاق كثيرًا عن الشهر السابق. 📌",
            increase: (percentage) => `زاد إنفاقك بنسبة ${percentage}٪ مقارنة بالشهر السابق. `,
            decrease: (percentage) => `انخفض إنفاقك بنسبة ${percentage}٪ مقارنة بالشهر السابق. `,
            increases: {
                high: "تحقق من النفقات التي أدت إلى هذه الزيادة. 🏝️",
                medium: "قد تكون هناك مناسبة خاصة أو مشتريات إضافية. 🎉",
                low: "هذه زيادة بسيطة، فالحياة مليئة بالمفاجآت. 🌟",
            },
            decreases: {
                high: "لقد خفضت نفقاتك بشكل كبير. أحسنت! 🏆",
                medium: "توفير رائع، محفظتك تشكرك. 💚",
                low: "حتى التخفيضات البسيطة تصنع فرقًا. 🎯",
            },
            transactionVerdicts: {
                more: "سجلت معاملات أكثر هذا الشهر. 📝",
                fewer: "سجلت معاملات أقل هذا الشهر. 🤔",
                same: "عدد المعاملات مماثل للشهر السابق. 🔄",
            },
        },
    },
};

export function formatReportCount(count: number, locale: Locale, forms: CountForms): string {
    const intlLocale = getIntlLocale(locale);
    const form = new Intl.PluralRules(intlLocale).select(count);
    const formattedCount = new Intl.NumberFormat(intlLocale).format(count);
    return forms[form](formattedCount);
}
