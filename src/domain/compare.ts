import { format, subMonths } from "date-fns";
import type { Expense } from "./expense";
import { formatCurrency } from "@/lib/utils";
import { getMonthExpenses, getMonthTotal } from "./aggregate";
import { getIntlLocale, getDateFnsLocale, type Locale } from "@/i18n";
import { formatReportCount, reportTranslations } from "./report-translations";

export type MonthComparisonData = {
    selectedTotal: number;
    previousTotal: number;
    selectedTransactions: number;
    previousTransactions: number;
    difference: number;
    percentChange: number;
}

export function generateMonthComparisonData(expenses: Expense[], selectedMonth: string): MonthComparisonData {
    const selectedMonthDate = new Date(selectedMonth + "-01")
    const previousMonthDate = subMonths(selectedMonthDate, 1)
    const previousMonth = format(previousMonthDate, "yyyy-MM")

    const selectedMonthExpenses = getMonthExpenses(expenses, selectedMonth)
    const previousMonthExpenses = getMonthExpenses(expenses, previousMonth)

    const selectedTotal = getMonthTotal(selectedMonthExpenses)
    const previousTotal = getMonthTotal(previousMonthExpenses)

    const selectedTransactions = selectedMonthExpenses.length
    const previousTransactions = previousMonthExpenses.length

    const difference = selectedTotal - previousTotal
    const percentChange = previousTotal > 0 ? ((difference / previousTotal) * 100) : 0

    return {
        selectedTotal,
        previousTotal,
        selectedTransactions,
        previousTransactions,
        difference,
        percentChange
    }
}

export function generateMonthComparisonReport(
    comparisonData: MonthComparisonData,
    selectedMonth: string, // yyyy-mm format
    currencyCode: string,
    locale: Locale = "en"
): string {
    const selectedMonthDate = new Date(selectedMonth + "-01");
    const previousMonthDate = subMonths(selectedMonthDate, 1);
    const dateLocale = getDateFnsLocale(locale);
    const intlLocale = getIntlLocale(locale);
    const formatAmount = (amount: number) =>
        formatCurrency(amount, currencyCode, intlLocale);
    const formatNumber = (value: number, fractionDigits = 1) =>
        new Intl.NumberFormat(intlLocale, { maximumFractionDigits: fractionDigits }).format(value);
    const translations = reportTranslations[locale].comparison;

    if (comparisonData.selectedTotal === 0 && comparisonData.previousTotal === 0) {
        return translations.empty;
    }

    const absoluteChange = Math.abs(comparisonData.percentChange);
    let verdict: string;
    if (comparisonData.previousTotal === 0) {
        verdict = translations.noPreviousSpending;
    } else if (absoluteChange < 5) {
        verdict = translations.unchanged;
    } else {
        const level = absoluteChange > 30 ? "high" : absoluteChange > 15 ? "medium" : "low";
        const percentage = formatNumber(absoluteChange);
        verdict = comparisonData.difference > 0
            ? translations.increase(percentage) + translations.increases[level]
            : translations.decrease(percentage) + translations.decreases[level];
    }

    const transactionVerdict = comparisonData.selectedTransactions > comparisonData.previousTransactions ? "more"
        : comparisonData.selectedTransactions < comparisonData.previousTransactions ? "fewer"
            : "same";
    const difference = comparisonData.difference < 0
        ? formatAmount(comparisonData.difference)
        : `+${formatAmount(comparisonData.difference)}`;

    return translations.template({
        selectedMonth: format(selectedMonthDate, "MMMM yyyy", { locale: dateLocale }),
        previousMonth: format(previousMonthDate, "MMMM yyyy", { locale: dateLocale }),
        selectedTotal: formatAmount(comparisonData.selectedTotal),
        previousTotal: formatAmount(comparisonData.previousTotal),
        difference,
        verdict,
        selectedTransactions: formatReportCount(comparisonData.selectedTransactions, locale, translations.transactions),
        previousTransactions: formatReportCount(comparisonData.previousTransactions, locale, translations.transactions),
        transactionVerdict: translations.transactionVerdicts[transactionVerdict],
    });
}

export function generateMonthComparison(expenses: Expense[], selectedMonth: string, currencyCode: string, locale: Locale = "en") {
    const comparisonData = generateMonthComparisonData(expenses, selectedMonth);
    return generateMonthComparisonReport(comparisonData, selectedMonth, currencyCode, locale);
}