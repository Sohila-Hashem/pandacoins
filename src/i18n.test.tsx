import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { getLastUsedLocale, isLocale, LocaleProvider, setLastUsedLocale, useI18n } from "./i18n";

function LocaleDetails() {
    const { t, formatDate, formatNumber, translateCategory } = useI18n();

    return (
        <p data-testid="locale-details">
            {t("language")}|{translateCategory("Food")}|{formatDate(new Date(2024, 0, 1), "MMMM yyyy")}|{formatNumber(1234.5)}
        </p>
    );
}

describe("localization", () => {
    beforeEach(() => {
        document.cookie = "locale=; Max-Age=0; Path=/";
        document.documentElement.lang = "en";
        document.documentElement.dir = "ltr";
    });

    it("uses English when no locale has been saved and validates supported locale prefixes", () => {
        expect(getLastUsedLocale()).toBe("en");
        expect(isLocale("en")).toBe(true);
        expect(isLocale("ar")).toBe(true);
        expect(isLocale("fr")).toBe(false);
    });

    it("remembers a supported locale in a first-party cookie", () => {
        setLastUsedLocale("ar");

        expect(getLastUsedLocale()).toBe("ar");
    });

    it("provides Arabic translations and right-to-left locale formatting", () => {
        render(
            <LocaleProvider locale="ar">
                <LocaleDetails />
            </LocaleProvider>,
        );

        expect(screen.getByTestId("locale-details").textContent).toContain("اللغة|الطعام|");
        expect(screen.getByTestId("locale-details").textContent).not.toContain("January");
        expect(document.documentElement.lang).toBe("ar");
        expect(document.documentElement.dir).toBe("rtl");
    });
});
