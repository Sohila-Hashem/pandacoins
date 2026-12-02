import { useMemo, type ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import i18n from "../../index";
import type { Locale } from "../../locales";

export function LocaleProvider({
	locale,
	children,
}: Readonly<{ locale: Locale; children: ReactNode }>) {
	const instance = useMemo(
		() => i18n.cloneInstance({ lng: locale, initAsync: false }),
		[locale],
	);
	return <I18nextProvider i18n={instance}>{children}</I18nextProvider>;
}
