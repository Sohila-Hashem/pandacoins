import { format, subMonths } from "date-fns";
import type { Expense } from "./expense";
import { formatCurrency } from "@/i18n/utils/formatters";
import { getMonthExpenses, getMonthTotal } from "./aggregate";
import { getIntlLocale, type Locale } from "@/i18n/locales";
import i18n from "@/i18n";

export type MonthComparisonData = {
	selectedTotal: number;
	previousTotal: number;
	selectedTransactions: number;
	previousTransactions: number;
	difference: number;
	percentChange: number;
};

function getChangeLevel(absoluteChange: number): "high" | "medium" | "low" {
	if (absoluteChange > 30) return "high";
	if (absoluteChange > 15) return "medium";
	return "low";
}

function getTransactionVerdict(
	selected: number,
	previous: number,
): "more" | "fewer" | "same" {
	if (selected > previous) return "more";
	if (selected < previous) return "fewer";
	return "same";
}

export function generateMonthComparisonData(
	expenses: Expense[],
	selectedMonth: string,
): MonthComparisonData {
	const selectedMonthDate = new Date(selectedMonth + "-01");
	const previousMonthDate = subMonths(selectedMonthDate, 1);
	const previousMonth = format(previousMonthDate, "yyyy-MM");

	const selectedMonthExpenses = getMonthExpenses(expenses, selectedMonth);
	const previousMonthExpenses = getMonthExpenses(expenses, previousMonth);

	const selectedTotal = getMonthTotal(selectedMonthExpenses);
	const previousTotal = getMonthTotal(previousMonthExpenses);

	const selectedTransactions = selectedMonthExpenses.length;
	const previousTransactions = previousMonthExpenses.length;

	const difference = selectedTotal - previousTotal;
	const percentChange =
		previousTotal > 0 ? (difference / previousTotal) * 100 : 0;

	return {
		selectedTotal,
		previousTotal,
		selectedTransactions,
		previousTransactions,
		difference,
		percentChange,
	};
}

export function generateMonthComparisonReport(
	comparisonData: MonthComparisonData,
	selectedMonth: string, // yyyy-mm format
	currencyCode: string,
	locale: Locale = "en",
): string {
	const selectedMonthDate = new Date(selectedMonth + "-01");
	const previousMonthDate = subMonths(selectedMonthDate, 1);
	const intlLocale = getIntlLocale(locale);
	const formatMonth = (date: Date) =>
		new Intl.DateTimeFormat(intlLocale, {
			month: "long",
			year: "numeric",
		}).format(date);
	const formatAmount = (amount: number) =>
		formatCurrency(amount, currencyCode, intlLocale);
	const formatNumber = (value: number, fractionDigits = 1) =>
		new Intl.NumberFormat(intlLocale, {
			maximumFractionDigits: fractionDigits,
		}).format(value);
	const t = i18n.getFixedT(locale, "reportText");

	if (
		comparisonData.selectedTotal === 0 &&
		comparisonData.previousTotal === 0
	) {
		return t("comparison.empty");
	}

	const absoluteChange = Math.abs(comparisonData.percentChange);
	let verdict: string;
	if (comparisonData.previousTotal === 0) {
		verdict = t("comparison.noPreviousSpending");
	} else if (absoluteChange < 5) {
		verdict = t("comparison.unchanged");
	} else {
		const level = getChangeLevel(absoluteChange);
		const percentage = formatNumber(absoluteChange);
		verdict =
			comparisonData.difference > 0
				? t(`comparison.increase_${level}`, { percentage })
				: t(`comparison.decrease_${level}`, { percentage });
	}

	const transactionVerdict = getTransactionVerdict(
		comparisonData.selectedTransactions,
		comparisonData.previousTransactions,
	);
	const difference =
		comparisonData.difference < 0
			? formatAmount(comparisonData.difference)
			: `+${formatAmount(comparisonData.difference)}`;

	return t("comparison.template", {
		selectedMonth: formatMonth(selectedMonthDate),
		previousMonth: formatMonth(previousMonthDate),
		selectedTotal: formatAmount(comparisonData.selectedTotal),
		previousTotal: formatAmount(comparisonData.previousTotal),
		difference,
		verdict,
		selectedTransactions: t("comparison.transactions", {
			count: comparisonData.selectedTransactions,
			formattedCount: new Intl.NumberFormat(intlLocale).format(
				comparisonData.selectedTransactions,
			),
		}),
		previousTransactions: t("comparison.transactions", {
			count: comparisonData.previousTransactions,
			formattedCount: new Intl.NumberFormat(intlLocale).format(
				comparisonData.previousTransactions,
			),
		}),
		transactionVerdict: t(
			`comparison.transactionVerdicts.${transactionVerdict}`,
		),
	});
}

export function generateMonthComparison(
	expenses: Expense[],
	selectedMonth: string,
	currencyCode: string,
	locale: Locale = "en",
) {
	const comparisonData = generateMonthComparisonData(expenses, selectedMonth);
	return generateMonthComparisonReport(
		comparisonData,
		selectedMonth,
		currencyCode,
		locale,
	);
}
