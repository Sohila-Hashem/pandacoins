import { endOfMonth, format, getDaysInMonth, isWithinInterval, startOfMonth } from "date-fns";
import type { Expense, ExpenseCategory } from "./expense";
import { formatCurrency } from "@/lib/utils";
import { HIGH_SPENDING_THRESHOLD, LOW_SPENDING_THRESHOLD, MEDIUM_SPENDING_THRESHOLD } from "@/lib/constants";
import { getIntlLocale, getDateFnsLocale, getTranslatedCategory, type Locale } from "@/i18n";
import { formatReportCount, reportTranslations } from "./report-translations";

export interface TopCategory {
    category: ExpenseCategory;
    amount: number;
}

export interface ReportInsights {
    total: number;
    categoryTotals: Record<ExpenseCategory, number>;
    categoryPercentages: CategoryStats[];
    topCategory: TopCategory;
    dailyAvg: number;
    totalTransactions: number;
}

export interface CategoryStats {
    category: ExpenseCategory;
    amount: number;
    percentage: number;
}

export function generateMonthlyReport(expenses: Expense[], month: string, currencyCode: string, locale: Locale = "en") {
    const monthDate = new Date(month + "-01");
    const monthExpenses = getMonthExpenses(expenses, month);
    const insights = generateReportInsightsData(monthExpenses, monthDate);
    return generateReportInsights(insights, monthDate, currencyCode, locale);
}

export const generateReportInsightsData = (expenses: Expense[], monthDate: Date): ReportInsights => {
    const total = getMonthTotal(expenses);
    const categoryTotals = getCategoriesTotal(expenses);
    const topCategory = getTopCategory(categoryTotals);
    const dailyAvg = total / getDaysInMonth(monthDate);
    const totalTransactions = expenses.length;
    const categoryPercentages = getCategoriesTotalPercentage(categoryTotals, total);

    return {
        total,
        categoryTotals,
        categoryPercentages,
        topCategory,
        dailyAvg,
        totalTransactions,
    };
}

export function generateReportInsights(
    insights: ReportInsights,
    monthDate: Date,
    currencyCode: string,
    locale: Locale = "en"
): string {
    const dateLocale = getDateFnsLocale(locale);
    const monthName = format(monthDate, "MMMM yyyy", { locale: dateLocale });
    const formatAmount = (amount: number) =>
        formatCurrency(amount, currencyCode, getIntlLocale(locale));
    const formatPercentage = (percentage: number) => {
        const intlLocale = getIntlLocale(locale);
        return new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 1 }).format(percentage);
    };
    const translations = reportTranslations[locale].monthly;

    if (insights.total === 0) {
        return translations.empty(monthName);
    }

    const topCategory = insights.topCategory;
    const topCategoryPercentage = insights.categoryPercentages.find((cat) => cat.category === topCategory.category)?.percentage || 0;
    const spendingLevel = topCategoryPercentage / 100 > HIGH_SPENDING_THRESHOLD ? "high"
        : topCategoryPercentage / 100 > MEDIUM_SPENDING_THRESHOLD ? "medium"
            : topCategoryPercentage / 100 > LOW_SPENDING_THRESHOLD ? "low"
                : "balanced";
    const translateCategory = (category: string) =>
        locale === "ar" ? getTranslatedCategory(category, locale) : category;
    const categories = getCategoriesTotalPercentage(insights.categoryTotals, insights.total)
        .map(({ category, amount, percentage }) =>
            translations.category(translateCategory(category), formatAmount(amount), formatPercentage(percentage)))
        .join("");

    return translations.template({
        month: monthName,
        total: formatAmount(insights.total),
        transactions: formatReportCount(insights.totalTransactions, locale, translations.transactions),
        dailyAverage: formatAmount(insights.dailyAvg),
        topCategory: translateCategory(topCategory.category),
        topAmount: formatAmount(topCategory.amount),
        topPercentage: formatPercentage(topCategoryPercentage),
        spendingMessage: translations.spending[spendingLevel],
        categories,
    });
}

export const getCategoriesTotal = (expenses: Expense[]) => {
    return expenses.reduce((acc, exp) => {
        acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
        return acc;
    }, {} as Record<ExpenseCategory, number>);
}

export const getMonthExpenses = (expenses: Expense[], month: string) => {
    const monthDate = new Date(month + "-01");
    const monthStart = startOfMonth(monthDate);
    const monthEnd = endOfMonth(monthDate);

    return expenses.filter((exp) => {
        const expDate = new Date(exp.date);
        return isWithinInterval(expDate, { start: monthStart, end: monthEnd });
    });
}

export const getMonthTotal = (expenses: Expense[]) => {
    return expenses.reduce((acc, exp) => acc + exp.amount, 0);
}

export const getTopCategory = (categoriesTotal: Record<ExpenseCategory, number>): TopCategory => {
    const entries = Object.entries(categoriesTotal);
    if (entries.length === 0) {
        return { category: "Other" as ExpenseCategory, amount: 0 };
    }
    const [category, amount] = entries.sort(([, a], [, b]) => b - a)[0];
    return { category: category, amount };
}

export const getCategoriesTotalPercentage = (categoriesTotal: Record<ExpenseCategory, number>, total: number): CategoryStats[] => {
    return Object.entries(categoriesTotal).map(([category, amount]) => {
        return {
            category: category,
            amount,
            percentage: (amount / total) * 100
        };
    }).sort((a, b) => b.percentage - a.percentage);
}