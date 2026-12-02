import {
	endOfMonth,
	getDaysInMonth,
	isWithinInterval,
	startOfMonth,
} from "date-fns";
import type { Expense, ExpenseCategory } from "./expense";
import { formatCurrency } from "@/i18n/utils/formatters";
import {
	HIGH_SPENDING_THRESHOLD,
	LOW_SPENDING_THRESHOLD,
	MEDIUM_SPENDING_THRESHOLD,
} from "@/lib/constants";
import { getIntlLocale, type Locale } from "@/i18n/locales";
import { getTranslatedCategory } from "@/i18n/use-localization";
import i18n from "@/i18n";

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

function getSpendingLevel(
	percentage: number,
): "high" | "medium" | "low" | "balanced" {
	const proportion = percentage / 100;
	if (proportion > HIGH_SPENDING_THRESHOLD) return "high";
	if (proportion > MEDIUM_SPENDING_THRESHOLD) return "medium";
	if (proportion > LOW_SPENDING_THRESHOLD) return "low";
	return "balanced";
}

export function generateMonthlyReport(
	expenses: Expense[],
	month: string,
	currencyCode: string,
	locale: Locale = "en",
) {
	const monthDate = new Date(month + "-01");
	const monthExpenses = getMonthExpenses(expenses, month);
	const insights = generateReportInsightsData(monthExpenses, monthDate);
	return generateReportInsights(insights, monthDate, currencyCode, locale);
}

export const generateReportInsightsData = (
	expenses: Expense[],
	monthDate: Date,
): ReportInsights => {
	const total = getMonthTotal(expenses);
	const categoryTotals = getCategoriesTotal(expenses);
	const topCategory = getTopCategory(categoryTotals);
	const dailyAvg = total / getDaysInMonth(monthDate);
	const totalTransactions = expenses.length;
	const categoryPercentages = getCategoriesTotalPercentage(
		categoryTotals,
		total,
	);

	return {
		total,
		categoryTotals,
		categoryPercentages,
		topCategory,
		dailyAvg,
		totalTransactions,
	};
};

export function generateReportInsights(
	insights: ReportInsights,
	monthDate: Date,
	currencyCode: string,
	locale: Locale = "en",
): string {
	const monthName = new Intl.DateTimeFormat(getIntlLocale(locale), {
		month: "long",
		year: "numeric",
	}).format(monthDate);
	const formatAmount = (amount: number) =>
		formatCurrency(amount, currencyCode, getIntlLocale(locale));
	const formatPercentage = (percentage: number) => {
		const intlLocale = getIntlLocale(locale);
		return new Intl.NumberFormat(intlLocale, {
			maximumFractionDigits: 1,
		}).format(percentage);
	};
	const t = i18n.getFixedT(locale, "reportText");

	if (insights.total === 0) {
		return t("monthly.empty", { month: monthName });
	}

	const topCategory = insights.topCategory;
	const topCategoryPercentage =
		insights.categoryPercentages.find(
			(cat) => cat.category === topCategory.category,
		)?.percentage || 0;
	const spendingLevel = getSpendingLevel(topCategoryPercentage);
	const translateCategory = (category: string) =>
		getTranslatedCategory(category, locale);
	const categories = getCategoriesTotalPercentage(
		insights.categoryTotals,
		insights.total,
	)
		.map(({ category, amount, percentage }) =>
			t("monthly.category", {
				category: translateCategory(category),
				amount: formatAmount(amount),
				percentage: formatPercentage(percentage),
			}),
		)
		.join("");

	return t("monthly.template", {
		month: monthName,
		total: formatAmount(insights.total),
		transactions: t("monthly.transactions", {
			count: insights.totalTransactions,
			formattedCount: new Intl.NumberFormat(getIntlLocale(locale)).format(
				insights.totalTransactions,
			),
		}),
		dailyAverage: formatAmount(insights.dailyAvg),
		topCategory: translateCategory(topCategory.category),
		topAmount: formatAmount(topCategory.amount),
		topPercentage: formatPercentage(topCategoryPercentage),
		spendingMessage: t(`monthly.spending.${spendingLevel}`),
		categories,
	});
}

export const getCategoriesTotal = (expenses: Expense[]) => {
	return expenses.reduce(
		(acc, exp) => {
			acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
			return acc;
		},
		{} as Record<ExpenseCategory, number>,
	);
};

export const getMonthExpenses = (expenses: Expense[], month: string) => {
	const monthDate = new Date(month + "-01");
	const monthStart = startOfMonth(monthDate);
	const monthEnd = endOfMonth(monthDate);

	return expenses.filter((exp) => {
		const expDate = new Date(exp.date);
		return isWithinInterval(expDate, { start: monthStart, end: monthEnd });
	});
};

export const getMonthTotal = (expenses: Expense[]) => {
	return expenses.reduce((acc, exp) => acc + exp.amount, 0);
};

export const getTopCategory = (
	categoriesTotal: Record<ExpenseCategory, number>,
): TopCategory => {
	const entries = Object.entries(categoriesTotal);
	if (entries.length === 0) {
		return { category: "Other" as ExpenseCategory, amount: 0 };
	}
	entries.sort(([, a], [, b]) => b - a);
	const [category, amount] = entries[0];
	return { category: category, amount };
};

export const getCategoriesTotalPercentage = (
	categoriesTotal: Record<ExpenseCategory, number>,
	total: number,
): CategoryStats[] => {
	return Object.entries(categoriesTotal)
		.map(([category, amount]) => {
			return {
				category: category,
				amount,
				percentage: (amount / total) * 100,
			};
		})
		.sort((a, b) => b.percentage - a.percentage);
};
