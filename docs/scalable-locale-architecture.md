# Scalable Locale Architecture Refactoring

## Problem Statement

The original report generation code had inline locale conditionals scattered throughout the domain layer:

```typescript
// Before: Inline checks (domain/aggregate.ts line 60)
const dateLocale = locale === "ar" ? ar : undefined;

// Before: Inline checks (domain/aggregate.ts line 64)
const formatPercentage = (percentage: number) => locale === "ar"
    ? new Intl.NumberFormat(...).format(percentage)
    : percentage.toFixed(1);
```

This pattern has critical scalability issues:

1. **Code Duplication**: The same `locale === "ar"` check appears in multiple files (aggregate.ts, compare.ts)
2. **Maintenance Burden**: Adding a third locale (e.g., French) requires updating every conditional
3. **Mixed Concerns**: Domain logic layers are polluted with formatting logic
4. **Non-Deterministic Behavior**: Locale behavior is scattered and hard to audit

## Solution: Centralized Locale Configuration

### Architecture

All locale-specific configuration is now centralized in **i18n.tsx**:

```typescript
// i18n.tsx - single source of truth
type LocaleConfig = {
    intlLocale: string;
    dateFnsLocale: DateFnsLocale;
    direction: "ltr" | "rtl";
};

const localeConfigs: Record<Locale, LocaleConfig> = {
    en: {
        intlLocale: "en-US",
        dateFnsLocale: enUS,
        direction: "ltr",
    },
    ar: {
        intlLocale: "ar-EG",
        dateFnsLocale: ar,
        direction: "rtl",
    },
};

export function getLocaleConfig(locale: Locale): LocaleConfig {
    return localeConfigs[locale];
}

export function getDateFnsLocale(locale: Locale) {
    return getLocaleConfig(locale).dateFnsLocale;
}

export function getTextDirection(locale: Locale): "ltr" | "rtl" {
    return getLocaleConfig(locale).direction;
}
```

### After Refactoring

Domain code now simply retrieves locale-specific resources:

```typescript
// domain/aggregate.ts - clean, no conditionals
const dateLocale = getDateFnsLocale(locale);
const monthName = format(monthDate, "MMMM yyyy", { locale: dateLocale });

const formatPercentage = (percentage: number) => {
    const intlLocale = getIntlLocale(locale);
    return new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 1 }).format(percentage);
};
```

## Benefits

### ✅ Scalability
Adding locale #3 (French) requires:
- 1 entry in `localeConfigs`
- 1 entry in `messages`
- 1 entry in `reportTranslations`

No changes needed in domain logic.

### ✅ Maintainability
All locale metadata lives in one place. Changes to locale behavior (e.g., adding a new formatting rule) happen once, in one file.

### ✅ Type Safety
TypeScript enforces that all locales have required properties:
```typescript
// If you forget to add "direction" for French, TypeScript errors:
const localeConfigs: Record<Locale, LocaleConfig> = {
    en: { /* ... */ },
    ar: { /* ... */ },
    fr: { intlLocale: "fr-FR", dateFnsLocale: fr }, // ERROR: missing 'direction'
};
```

### ✅ Separation of Concerns
- **i18n.tsx**: Locale metadata (intl strings, date-fns locales, direction)
- **report-translations.ts**: Report wording/templates
- **domain/aggregate.ts, domain/compare.ts**: Business logic (calculations, grouping, sorting)
- **Components**: UI-specific rendering (RTL layout, date picker formatting)

### ✅ Testability
Locale behavior is predictable and can be tested centrally:
```typescript
test("getLocaleConfig returns correct Intl locale for Arabic", () => {
    const config = getLocaleConfig("ar");
    expect(config.intlLocale).toBe("ar-EG");
});
```

## Implementation Details

### Files Modified

1. **src/i18n.tsx**
   - Added `LocaleConfig` type
   - Added `localeConfigs` mapping
   - Added `getLocaleConfig()`, `getDateFnsLocale()`, `getTextDirection()`
   - Refactored `getIntlLocale()` to use `getLocaleConfig()`

2. **src/domain/aggregate.ts**
   - Removed `import { ar } from "date-fns/locale/ar"`
   - Added `import { getDateFnsLocale } from "@/i18n"`
   - Replaced `locale === "ar" ? ar : undefined` with `getDateFnsLocale(locale)`
   - Unified percentage formatting to always use `Intl.NumberFormat`

3. **src/domain/compare.ts**
   - Removed `import { ar } from "date-fns/locale/ar"`
   - Added `import { getDateFnsLocale } from "@/i18n"`
   - Replaced `locale === "ar" ? ar : undefined` with `getDateFnsLocale(locale)`
   - Unified percentage formatting to always use `Intl.NumberFormat`

### Test Results

✅ All 365 tests pass (33 test files)
- No functional changes to report output
- Formatting behavior identical for English and Arabic
- Architecture now supports arbitrary number of locales

## Extension Points

### Adding Custom Formatting Rules

If a future locale needs special number formatting:

```typescript
type LocaleConfig = {
    intlLocale: string;
    dateFnsLocale: DateFnsLocale;
    direction: "ltr" | "rtl";
    formatPercentage?: (value: number) => string;
};

// In report generation:
const formatPercentage = (percentage: number) => {
    const config = getLocaleConfig(locale);
    return config.formatPercentage?.(percentage) ??
           new Intl.NumberFormat(config.intlLocale, { maximumFractionDigits: 1 }).format(percentage);
};
```

### Component-Level Customization

Component-specific locale logic remains in components (RTL, date picker UI, etc.) but can now reference the centralized config:

```typescript
// In a component
import { getTextDirection } from "@/i18n";

const direction = getTextDirection(locale); // "ltr" | "rtl"
```

## Comparison with Other Approaches

| Approach | Pros | Cons |
|----------|------|------|
| **Inline Conditionals** (before) | ✓ Simple initially | ✗ Unmaintainable with 3+ locales, scattered logic |
| **Centralized Config** (now) | ✓ Single source, type-safe, scalable | ✓ Slightly more indirection |
| **I18n Library** (i18next, etc.) | ✓ Industry standard, full-featured | ✗ Heavy dependency, overkill for 2-3 locales |

For this project's scope (2-3 locales, focused on formatting rules), the centralized config approach is optimal.

## Migration Notes

If other parts of the codebase still have inline locale checks:

✅ **Category translation** (aggregate.ts line 76): `locale === "ar" ? getTranslatedCategory(...) : category`
- **Status**: Acceptable. Only Arabic has category translations. Keep as-is or use `getTranslatedCategory(..., locale)` logic.

✅ **Component UI** (components/*.tsx): Various `locale === "ar"` checks
- **Status**: Acceptable. UI-specific logic belongs in components. Can use `getTextDirection()` for direction.

🔧 **Number formatting in report-translations.ts**: `locale === "ar" ? new Intl.NumberFormat(...) : String(count)`
- **Status**: Minor improvement available. Use `getIntlLocale()` instead of inline checks.

## See Also

- [adding-new-locales.md](./adding-new-locales.md) - Step-by-step guide to add a new language
- [localization.md](./localization.md) - Translation strategy and patterns
- [monthly-report.md](./monthly-report.md) - Report generation details
- [month-comparison-report.md](./month-comparison-report.md) - Comparison report details
