import { ar } from "date-fns/locale/ar";
import { enUS } from "date-fns/locale/en-US";

export const locales = {
	en: {
		nativeName: "English",
		direction: "ltr",
		intlLocale: "en-US",
		dateFnsLocale: enUS,
	},
	ar: {
		nativeName: "العربية",
		direction: "rtl",
		intlLocale: "ar-EG",
		dateFnsLocale: ar,
	},
} as const;

export type Locale = keyof typeof locales;
export const DEFAULT_LOCALE: Locale = "en";
export const SUPPORTED_LOCALES: Locale[] =
	Object.keys(locales).filter(isLocale);

export function isLocale(value: string): value is Locale {
	return Object.hasOwn(locales, value);
}

export function getIntlLocale(locale: Locale): string {
	return locales[locale].intlLocale;
}

export function getDateFnsLocale(locale: Locale) {
	return locales[locale].dateFnsLocale;
}

export function setLastUsedLocale(locale: Locale): void {
	document.cookie = `locale=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

export function getLastUsedLocale(): Locale {
	const saved = document.cookie
		.split("; ")
		.find((cookie) => cookie.startsWith("locale="))
		?.slice("locale=".length);
	return saved && isLocale(saved) ? saved : DEFAULT_LOCALE;
}
