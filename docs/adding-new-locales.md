# Adding New Locales

This document explains how to add support for a new language/locale to the report generation system.

## Architecture Overview

The localization system is centralized around a few key components:

1. **i18n.tsx**: Central configuration mapping locale → locale-specific resources
2. **report-translations.ts**: Report templates and translations
3. **domain/aggregate.ts** and **domain/compare.ts**: Report generation (domain logic)
4. **Components**: UI-specific localization (RTL, date pickers, etc.)

## Steps to Add a New Locale

### Step 1: Extend i18n.tsx

Add the locale to `SUPPORTED_LOCALES` and create a `LocaleConfig` entry.

```typescript
// i18n.tsx
export const SUPPORTED_LOCALES = ["en", "ar", "fr"] as const;

const localeConfigs: Record<Locale, LocaleConfig> = {
    en: { /* ... */ },
    ar: { /* ... */ },
    fr: {
        intlLocale: "fr-FR",
        dateFnsLocale: fr, // import from date-fns/locale/fr
        direction: "ltr",
    },
};
```

Then add the message translations:

```typescript
// i18n.tsx - in the messages object
const messages = {
    en: { /* ... */ },
    ar: { /* ... */ },
    fr: {
        // All English keys with French translations
        categoryFood: "Alimentation",
        categoryTransport: "Transport",
        // ... etc
    },
} as const;
```

**Important**: The TypeScript compiler will catch missing keys if you don't add all translations upfront.

### Step 2: Add Report Templates

Add a new locale entry to `reportTranslations` in report-translations.ts:

```typescript
// report-translations.ts
export const reportTranslations: Record<Locale, { monthly: MonthlyReportTranslations; comparison: ComparisonReportTranslations }> = {
    en: { /* ... */ },
    ar: { /* ... */ },
    fr: {
        monthly: {
            empty: (monthName) => `Aucune dépense en ${monthName}.`,
            category: (name, amount, percentage) => `• ${name}: ${amount} (${percentage}%)\n`,
            transactions: /* ... */,
            spending: { /* ... */ },
            template: (values) => `Rapport de dépenses - ${values.month}\n...`,
        },
        comparison: {
            empty: "Aucune dépense à comparer.",
            unchanged: "Vos dépenses sont restées stables.",
            noPreviousSpending: "Aucune dépense le mois précédent.",
            increase: (pct) => `Augmentation de ${pct}%`,
            decrease: (pct) => `Diminution de ${pct}%`,
            increases: { /* ... */ },
            decreases: { /* ... */ },
            transactions: /* ... */,
            transactionVerdicts: { /* ... */ },
            template: (values) => `Comparaison - ${values.selectedMonth} vs ${values.previousMonth}\n...`,
        },
    },
};
```

### Step 3: (Optional) Component Updates

If the new locale needs special UI handling (RTL, date picker format, etc.), update components as needed:

- Check `src/components/expense-table.tsx`, `expense-form.tsx`, etc. for locale-specific UI logic
- Use the `getTextDirection()` function from i18n.tsx for RTL/LTR layout
- The centralized `getLocaleConfig()` provides all locale metadata in one place

### Step 4: Test

Add test cases for the new locale:

```typescript
// tests/aggregate.test.ts
describe("French locale", () => {
    test("generates monthly report in French", () => {
        const report = generateMonthlyReport(expenses, "2024-01", "USD", "fr");
        expect(report).toContain("Alimentation");
    });
});
```

## Benefits of This Architecture

✅ **Single Source of Truth**: All locale configuration in `localeConfigs`
✅ **No Scattered Conditionals**: No `if (locale === "ar")` checks throughout domain code
✅ **Easy to Extend**: Adding a locale is a single, predictable process
✅ **Type Safety**: TypeScript ensures all locales have required messages and configs
✅ **Separation of Concerns**: Formatting rules (i18n.tsx) separate from templates (report-translations.ts) and business logic (domain code)

## Example: Adding Locale with Reverse Formatting

Suppose a locale formats numbers differently. You can extend `LocaleConfig`:

```typescript
type LocaleConfig = {
    intlLocale: string;
    dateFnsLocale: DateFnsLocale;
    direction: "ltr" | "rtl";
    // Add custom formatters:
    formatPercentage?: (value: number) => string;
};
```

Then use it in report generation:

```typescript
const formatPercentage = (percentage: number) => {
    const config = getLocaleConfig(locale);
    return config.formatPercentage?.(percentage) ?? 
           new Intl.NumberFormat(config.intlLocale).format(percentage);
};
```

## Current Locales

| Locale | Code | Direction | Sample |
|--------|------|-----------|--------|
| English (US) | en | LTR | "Food: $100.50 (25.5%)" |
| Arabic (Egypt) | ar | RTL | "الطعام: 100,50 $ (25,5%)" |

## See Also

- [localization.md](./localization.md) - Translation strategy and patterns
- [monthly-report.md](./monthly-report.md) - Report generation details
- [month-comparison-report.md](./month-comparison-report.md) - Comparison report details
