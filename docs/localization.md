# Localization and report templates

PandaCoins supports English (`en`) and Arabic (`ar`). Localization covers
interface text, document direction, dates, numbers, currencies, category names,
and the generated monthly and comparison reports. It does not translate
user-entered descriptions or use a translation service.

For the calculations behind each report, see the [monthly aggregate report](./monthly-report.md)
and [month comparison report](./month-comparison-report.md) guides.

## Where things live

| Responsibility | Location |
| --- | --- |
| Supported locales, UI messages, formatting helpers and locale context | [i18n.tsx](../src/i18n.tsx) |
| Locale validation and provider | [locale route](../src/routes/$locale.tsx) |
| Default-language redirect | [index route](../src/routes/index.tsx) |
| Language selector | [customization toggle](../src/components/customization-toggle.tsx) |
| Monthly calculations and report assembly | [aggregate.ts](../src/domain/aggregate.ts) |
| Comparison calculations and report assembly | [compare.ts](../src/domain/compare.ts) |
| Locale-specific report templates and variants | [report-translations.ts](../src/domain/report-translations.ts) |
| Spending thresholds and existing English spending messages | [constants.ts](../src/lib/constants.ts) |

## Selecting and applying a locale

1. A localized page has a locale in its URL, such as `/en` or `/ar`.
   `SUPPORTED_LOCALES` defines the accepted values and the `Locale` type.
   The locale route uses `isLocale` to reject unsupported values.
2. Before loading the locale route, the app sets the document language and
   direction and saves the locale in a first-party `locale` cookie. The cookie
   has a one-year lifetime. Visiting `/` redirects to the last supported saved
   locale, or `en` if none is available.
3. `LocaleProvider` supplies the locale through React context. It also updates
   the document language, direction, title and description. Arabic uses `rtl`;
   English uses `ltr`.
4. The settings language selector navigates to the selected locale while
   preserving the URL's search and fragment. Components use `useI18n()` to
   access the active locale and translation helpers.

## Interface messages

The `messages` object in [i18n.tsx](../src/i18n.tsx) contains a dictionary for
each locale. Components request a key through `t`:

```tsx
const { t } = useI18n();

t("language");
t("countTotal", { count: 5 });
```

For English, the second call replaces `{count}` in `"Total: {count}"` with `5`.
`t` performs literal placeholder replacement; it does not automatically
choose plural forms or format numbers. Format a value or choose a message key
before passing it in when needed. `MessageKey` is derived from the English
dictionary, so keep corresponding keys in every locale. The current dictionary
type does not itself enforce complete key and placeholder parity across
locales.

`useI18n()` also exposes `formatDate`, `formatNumber`, `translateCategory`,
and `localizeError`. Known error strings are mapped to message keys;
unrecognized error text is returned unchanged.

## How dynamic reports are translated

Report wording is separate from the calculations. The report components obtain
`locale` from `useI18n()` and pass it, the selected month, expenses and currency
code to the domain functions. The domain functions select
`reportTranslations[locale].monthly` or `.comparison`. The report functions
default to English when no locale is passed.

Each locale defines a **complete template function** for each report, plus
functions or strings for its empty state, repeated category rows, conditional
sentences and transaction-count forms. A template receives a typed object of
already formatted values and embeds them using ordinary TypeScript template
literals:

```ts
// Simplified illustration, not the complete report template.
template: ({ month, total, transactions }) =>
    `Summary for ${month}: ${total} across ${transactions}.`
```

This is different from the UI's `{count}` replacement: report templates are
TypeScript functions, not parsed template strings. They can arrange the fields
and punctuation differently for each language. Data such as a custom category
name is passed as a value, not processed again as a placeholder.

The result is a plain string. Report components render it in a paragraph with
`whitespace-pre-wrap`, preserving newlines. The `**` markers in the strings
are currently displayed as literal text; there is no Markdown renderer.

### Monthly report

`generateMonthlyReport` filters the selected month's expenses, then
`generateReportInsightsData` computes the total, category totals and
percentages, top category, daily average and transaction count. The daily
average uses the number of days in the selected month.

`generateReportInsights` then:

1. Formats the month and selects `monthly.empty(month)` if the total is zero.
2. Selects a spending message based on the top category's percentage:

   | Top category's share | Message key |
   | --- | --- |
   | Greater than 50% | `high` |
   | Greater than 40%, up to and including 50% | `medium` |
   | Greater than 30%, up to and including 40% | `low` |
   | 30% or less | `balanced` |

3. Formats the transaction count using the locale's plural forms. It formats
   each category row with the locale's `category` function and joins the rows
   in descending percentage order.
4. Passes the formatted month, amounts, count, top category, percentage,
   selected message and category rows to `monthly.template`.

For example, if the top category accounts for 45% of a month's total, the
domain selects `medium`. The English template receives the corresponding
English message; the Arabic template receives the Arabic message. The
threshold is selected once, independent of the wording. The existing English
spending messages are imported into the report translation module from
[constants.ts](../src/lib/constants.ts); the Arabic variants are defined
directly in the report translation module.

### Month comparison

`generateMonthComparisonData` calculates selected and previous month totals
and transaction counts, their difference, and percentage change. The
percentage is `(selectedTotal - previousTotal) / previousTotal * 100` when
the previous total is positive. When it is not positive, the data object
stores `0` to avoid division by zero; that value is not a meaningful
percentage change from zero.

`generateMonthComparisonReport` selects:

- `empty` if both totals are zero.
- `noPreviousSpending` if the previous total is zero and the selected total
  is not zero; no percentage is shown.
- `unchanged` if the absolute percentage change is below 5%.
- Otherwise, an `increase` or `decrease` sentence, followed by its `high`
  variant for an absolute change greater than 30%, `medium` for greater than
  15%, or `low` for the remaining changes.
- A `more`, `fewer` or `same` transaction verdict based on the two counts.

The report formats negative differences as negative currency amounts and
prefixes nonnegative differences with `+`. It passes the selected text and
formatted values to `comparison.template`. For example, an increase from
100 to 120 selects `increase` and the `medium` increase variant.

### Numbers, dates and categories

- `getIntlLocale` maps `en` to `en-US` and `ar` to `ar-EG`.
  `formatCurrency` uses `Intl.NumberFormat` with the selected currency code
  and that locale; the display language does not choose the currency.
- Report month names use `date-fns`: Arabic explicitly uses its Arabic
  locale; English uses the default. English report percentages use one fixed
  decimal place. Arabic percentages use localized digits and up to one
  fractional digit.
- `formatReportCount` uses `Intl.PluralRules` to select `zero`, `one`, `two`,
  `few`, `many` or `other` from the report's count forms. Each form is a
  function that receives a formatted count. Arabic counts use
  `Intl.NumberFormat`; English counts currently use `String(count)`.
- `getTranslatedCategory` derives a message key from a category name by
  removing non-ASCII letters and prefixing `category`. If the key exists, it
  returns the locale's message; otherwise it returns the original name. This
  usually preserves custom category names, but a custom name that normalizes
  to an existing key will use that key's translation. Monthly reports
  currently call this helper only for Arabic.

## Benefits and current limits

- **One place for report structure:** each locale can change sentence order,
  punctuation and report layout without duplicating calculations.
- **Consistent decisions:** calculations, thresholds and outcome selection
  remain shared, so the languages use the same underlying data and rules.
- **Typed inputs:** `MonthlyValues`, `ComparisonValues` and
  `ReportTranslations` describe the values and variants templates accept.
  `Record<Locale, ReportTranslations>` requires a report entry for every
  supported locale.
- **Grammar and formatting:** separate count forms and locale-aware formatting
  support differences in plurals, digits, dates and currencies.
- **No runtime translation service:** messages and templates ship with the
  app and do not require a network request.

The current implementation is tailored to two languages. Several formatting,
direction, category and UI decisions explicitly check for `ar`; adding a
locale to `SUPPORTED_LOCALES` alone will not fully localize the app. Report
templates are code, so changing them requires a build. Report sentence
variants are composed in a fixed order by the domain layer; a language that
needs a different sentence structure may require adjusting that interface.

## Extending localization

### Add or change report wording

1. Identify whether the wording belongs to the full `template`, a category
   row, an empty state, a count form or a conditional variant in
   [report-translations.ts](../src/domain/report-translations.ts). The
   existing English spending messages are in
   [constants.ts](../src/lib/constants.ts).
2. Update the corresponding entries for the supported locales. Keep domain
   thresholds and calculations in the domain files, not in translated text.
3. If a new dynamic value is needed, extend `MonthlyValues` or
   `ComparisonValues`, provide the formatted value from the domain function,
   and use it in the locale templates. If adding a new outcome or plural
   variant, update its type, selection logic and each locale's entries.
4. Check the generated output for empty data, relevant threshold boundaries,
   count wording, currency, custom categories and layout. The existing domain
   report tests exercise English report behavior.

### Add a locale

Adding a third locale is a cross-cutting change, not just another template:

1. Add its code to `SUPPORTED_LOCALES` and its full UI dictionary to
   `messages`. Add all required report templates, conditional variants and
   count forms to `reportTranslations`.
2. Extend `getIntlLocale` and the date-fns locale selection for both UI and
   reports. Review number, percentage and count formatting, including the
   current Arabic-specific branches.
3. Update the language selector's options **and** its `en|ar` URL-matching
   expression so switching away from the new locale works. Review route
   validation, cookie fallback and navigation.
4. Set the appropriate document language, direction, title and description.
   Review direction-specific UI such as the selector, dialogs, tables and
   toast position; current checks often assume that only Arabic is RTL.
5. Add category names and review category lookup and custom-name collisions.
   Update report category translation so the new locale actually uses them.
6. Check actual reports and UI for the new language, especially plural
   categories, long text, bidirectional currency signs, threshold boundaries
   and zero-baseline comparisons. Update relevant documentation.

Longer term, locale metadata for direction, Intl/date-fns locales and
language labels could replace scattered two-language checks. A shared
message schema or localization library could enforce UI key and placeholder
parity and offer richer plural handling if the number of languages grows.
These are possible improvements, not features of the current implementation.
