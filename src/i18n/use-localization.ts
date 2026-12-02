import { useTranslation } from "react-i18next";
import i18n from "./index";
import { getDateFnsLocale, isLocale, type Locale } from "./locales";
import {
	formatDate as formatLocalizedDate,
	formatNumber as formatLocalizedNumber,
} from "./utils/formatters";
import type { TranslationResources } from "./types/i18next";

type UiNamespace = Exclude<keyof TranslationResources, "reportText">;
export type MessageKey = {
	[
		Namespace in UiNamespace
	]: `${Namespace}:${keyof TranslationResources[Namespace] & string}`;
}[UiNamespace];

const errorMessageKeys: Record<string, MessageKey> = {
	"Category name cannot be empty.": "customCategories:categoryNameEmpty",
	"Category already exists.": "customCategories:categoryAlreadyExists",
	"Failed to load custom categories":
		"validationAndNotifications:failedLoadCategories",
	"Failed to load custom categories.":
		"validationAndNotifications:failedLoadCategories",
	"Failed to add category": "validationAndNotifications:failedAddCategory",
	"Failed to add category.": "validationAndNotifications:failedAddCategory",
	"Failed to delete category":
		"validationAndNotifications:failedDeleteCategory",
	"Failed to delete category.":
		"validationAndNotifications:failedDeleteCategory",
	"Failed to update category":
		"validationAndNotifications:failedUpdateCategory",
	"Failed to update category.":
		"validationAndNotifications:failedUpdateCategory",
	"Failed to export expenses.":
		"validationAndNotifications:failedExportExpenses",
	"Failed to import expenses.":
		"validationAndNotifications:failedImportExpenses",
	"No expenses to export.":
		"validationAndNotifications:noExpensesToExportWorker",
	"Something went wrong. Please try again later.":
		"validationAndNotifications:tryAgainLater",
	"Import failed": "dataTransfer:importFailed",
	"An unexpected error occurred during import.":
		"dataTransfer:unexpectedImportError",
};

export function getTranslatedCategory(
	category: string,
	locale: Locale,
): string {
	const key = `category${category.replaceAll(/[^a-zA-Z]/g, "")}`;
	const translated: unknown = i18n.getResource(locale, "presetCategories", key);
	return typeof translated === "string" ? translated : category;
}

export function useLocalization() {
	const { i18n: instance } = useTranslation("sharedUi");
	const locale = instance.language;
	if (!isLocale(locale))
		throw new Error(`Unsupported active locale: ${locale}`);
	const formatDate = (date: Date, options: Intl.DateTimeFormatOptions) =>
		formatLocalizedDate(date, locale, options);
	const formatNumber = (value: number, options?: Intl.NumberFormatOptions) =>
		formatLocalizedNumber(value, locale, options);
	const translateCategory = (category: string) =>
		getTranslatedCategory(category, locale);
	const localizeError = (
		message: string | undefined,
		fallbackKey: MessageKey,
	) => {
		if (!message) return instance.t(fallbackKey);
		return errorMessageKeys[message]
			? instance.t(errorMessageKeys[message])
			: message;
	};

	return {
		locale,
		dateFnsLocale: getDateFnsLocale(locale),
		formatDate,
		formatNumber,
		translateCategory,
		localizeError,
	};
}
