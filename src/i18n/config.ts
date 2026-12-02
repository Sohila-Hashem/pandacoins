import type { InitOptions } from "i18next";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "./locales";

export const i18nOptions = {
	lng: DEFAULT_LOCALE,
	fallbackLng: DEFAULT_LOCALE,
	supportedLngs: SUPPORTED_LOCALES,
	ns: [],
	defaultNS: "sharedUi",
	interpolation: { escapeValue: false },
	react: { useSuspense: true },
	saveMissing: import.meta.env.DEV,
	missingKeyHandler: (_languages, namespace, key) => {
		console.warn(`Missing translation: ${namespace}:${key}`);
	},
	parseMissingKeyHandler: (key) => {
		throw new Error(`Missing translation: ${key}`);
	},
} satisfies InitOptions;
