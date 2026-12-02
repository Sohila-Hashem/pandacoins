import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { DEFAULT_LOCALE, type Locale } from "./locales";
import { i18nOptions } from "./config";

export const namespaces = [
	"metadata",
	"settings",
	"landing",
	"expenses",
	"customCategories",
	"reports",
	"dataTransfer",
	"sharedUi",
	"validationAndNotifications",
	"presetCategories",
	"reportText",
] as const;
export type Namespace = (typeof namespaces)[number];

const resourceFiles = import.meta.glob<{ default: Record<string, unknown> }>(
	"./resources/*/*.json",
);
const initialization = i18n.use(initReactI18next).init(i18nOptions);

export async function loadTranslations(
	locale: Locale,
	required: readonly Namespace[],
): Promise<void> {
	await initialization;
	const languages: Locale[] =
		locale === DEFAULT_LOCALE ? [locale] : [DEFAULT_LOCALE, locale];
	await Promise.all(
		languages.flatMap((language) =>
			required.map(async (namespace) => {
				if (i18n.hasResourceBundle(language, namespace)) return;
				const path = `./resources/${language}/${namespace}.json`;
				const loader = resourceFiles[path];
				if (!loader) throw new Error(`Missing translation resource: ${path}`);
				const resource = await loader();
				i18n.addResourceBundle(language, namespace, resource.default);
			}),
		),
	);
}

export default i18n;
