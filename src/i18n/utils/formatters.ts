import { getIntlLocale, type Locale } from "../locales";

export function formatDate(
	date: Date,
	locale: Locale,
	options: Intl.DateTimeFormatOptions,
): string {
	return new Intl.DateTimeFormat(getIntlLocale(locale), options).format(date);
}

export function formatNumber(
	value: number,
	locale: Locale,
	options?: Intl.NumberFormatOptions,
): string {
	return new Intl.NumberFormat(getIntlLocale(locale), options).format(value);
}

export function formatCurrency(
	amount: number,
	currency: string = "USD",
	locale: string = "en-US",
): string {
	return new Intl.NumberFormat(locale, {
		style: "currency",
		currency,
		currencyDisplay: "narrowSymbol",
		minimumFractionDigits: 0,
		maximumFractionDigits: 2,
	}).format(amount);
}
