import { locales, type Locale } from "../locales";

export function getTextDirection(locale: Locale): "ltr" | "rtl" {
	return locales[locale].direction;
}
