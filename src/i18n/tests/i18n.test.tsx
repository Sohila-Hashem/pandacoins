import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useTranslation } from "react-i18next";
import i18n, { loadTranslations, namespaces } from "../index";
import { getLastUsedLocale, isLocale, setLastUsedLocale } from "../locales";
import { getTextDirection } from "../utils/direction";
import { useLocalization } from "../use-localization";
import { LocaleProvider } from "./helpers/test-locale-provider";

function LocaleDetails() {
	const { t } = useTranslation(namespaces);
	const { formatDate, formatNumber, translateCategory, localizeError } =
		useLocalization();
	return (
		<p data-testid="locale-details">
			{t("settings:language")}|
			{t("customCategories:editCategory", { name: "Books" })}|
			{translateCategory("Food")}|{translateCategory("Books")}|
			{localizeError(
				"Category name cannot be empty.",
				"validationAndNotifications:tryAgainLater",
			)}
			|{formatDate(new Date(2024, 0, 1), { month: "long", year: "numeric" })}|
			{formatNumber(1234.5)}
		</p>
	);
}

describe("localization", () => {
	beforeEach(() => {
		document.cookie = "locale=; Max-Age=0; Path=/";
	});

	it("validates locales and uses English when no valid preference is saved", () => {
		expect(getLastUsedLocale()).toBe("en");
		expect(isLocale("en")).toBe(true);
		expect(isLocale("ar")).toBe(true);
		expect(isLocale("fr")).toBe(false);
		document.cookie = "locale=fr; Path=/";
		expect(getLastUsedLocale()).toBe("en");
	});

	it("remembers a supported locale and provides its direction", () => {
		setLastUsedLocale("ar");
		expect(getLastUsedLocale()).toBe("ar");
		expect(getTextDirection("ar")).toBe("rtl");
		expect(getTextDirection("en")).toBe("ltr");
	});

	it("resolves translations, interpolation, categories and formatting for the active locale", () => {
		const { rerender } = render(
			<LocaleProvider locale="en">
				<LocaleDetails />
			</LocaleProvider>,
		);
		expect(screen.getByTestId("locale-details")).toHaveTextContent(
			"Language|Edit Books category|Food|Books|Category name cannot be empty.|January 2024|1,234.5",
		);
		rerender(
			<LocaleProvider locale="ar">
				<LocaleDetails />
			</LocaleProvider>,
		);
		expect(screen.getByTestId("locale-details")).toHaveTextContent(
			"اللغة|تعديل فئة Books|الطعام|Books|يجب إدخال اسم للفئة.",
		);
		expect(screen.getByTestId("locale-details")).not.toHaveTextContent(
			"January",
		);
	});

	it("loads every namespace for both locales and applies Arabic plural rules", async () => {
		await loadTranslations("ar", namespaces);
		for (const locale of ["en", "ar"] as const) {
			for (const namespace of namespaces) {
				expect(i18n.hasResourceBundle(locale, namespace)).toBe(true);
			}
		}
		const t = i18n.getFixedT("ar", "reportText");
		expect(
			t("monthly.transactions", { count: 1, formattedCount: "١" }),
		).not.toBe(t("monthly.transactions", { count: 3, formattedCount: "١" }));
	});

	it("uses the Arabic transaction-count forms for one, two, few, and many", () => {
		const t = i18n.getFixedT("ar", "expenses");
		expect(t("transactionCount", { count: 1, formattedCount: "١" })).toBe(
			"معاملة واحدة",
		);
		expect(t("transactionCount", { count: 2, formattedCount: "٢" })).toBe(
			"معاملتان",
		);
		expect(t("transactionCount", { count: 3, formattedCount: "٣" })).toBe(
			"٣ معاملات",
		);
		expect(t("transactionCount", { count: 11, formattedCount: "١١" })).toBe(
			"١١ معاملة",
		);
	});

	it("pluralizes import summaries while retaining interpolated details", () => {
		const en = i18n.getFixedT("en", "dataTransfer");
		const ar = i18n.getFixedT("ar", "dataTransfer");
		expect(
			en("importSummary", {
				count: 1,
				formattedCount: "1",
				skipped: "Skipped 2 invalid rows.",
			}),
		).toBe("Added 1 expense. Skipped 2 invalid rows.");
		expect(
			ar("importSummary", { count: 2, formattedCount: "٢", skipped: "!" }),
		).toBe("تمت إضافة نفقتين. !");
	});

	it("falls back to English and raises an error rather than displaying a missing key", () => {
		const english = i18n.getResourceBundle("en", "settings");
		const arabic = i18n.getResourceBundle("ar", "settings");
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		try {
			i18n.removeResourceBundle("ar", "settings");
			const translate = i18n.getFixedT("ar", "settings");
			expect(translate("language")).toBe("Language");
			i18n.removeResourceBundle("en", "settings");
			expect(() => translate("language")).toThrow("Missing translation");
		} finally {
			i18n.addResourceBundle("en", "settings", english);
			i18n.addResourceBundle("ar", "settings", arabic);
			warn.mockRestore();
		}
	});
});
