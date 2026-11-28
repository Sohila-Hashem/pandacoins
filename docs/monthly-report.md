# Monthly aggregate report

The monthly report summarizes expenses for one selected month. It calculates
totals and category statistics, selects a spending insight, and inserts the
results into a locale-specific text template. The calculation is
deterministic; it does not call an AI model or a remote service.

For comparison with the previous month, see the
[month comparison report](./month-comparison-report.md). For translation and
template details, see the [localization guide](./localization.md).

## Entry point and inputs

[MonthlyReport](../src/components/monthly-report.tsx) receives the current
expense array and selected currency. It:

1. Uses `getAvailableMonths` to derive unique `yyyy-MM` values from expense
   dates and sort them newest first.
2. Lets the user choose an available month. The Generate button is disabled
   until a month is selected and while a report is being generated.
3. Shows a loading state, waits 1.5 seconds, then calls
   `generateMonthlyReport(expenses, selectedMonth, currency.code, locale)`.
   The delay is a UI simulation, not calculation time or an AI request.
4. Stores the returned string in component state and displays it.

The report uses the full expense array passed to the component, not the
expense table's current category or pagination filters. The month selector
normally offers only months represented in that array, although the domain
functions can also be called directly with another month.

Each expense has an amount, date, and category; its ID and description do not
affect the calculation. The currency code controls display formatting. The
amounts are summed as recorded: selecting a currency does not perform
currency conversion. The optional `locale` defaults to `en` in the domain
entry point.

## Calculation pipeline

The logic lives in [aggregate.ts](../src/domain/aggregate.ts):

```text
generateMonthlyReport
  -> getMonthExpenses
  -> generateReportInsightsData
       -> getMonthTotal
       -> getCategoriesTotal
       -> getTopCategory
       -> getCategoriesTotalPercentage
  -> generateReportInsights
       -> select and fill locale-specific template
```

### 1. Select the month's expenses

`generateMonthlyReport` constructs a date from the supplied `yyyy-MM` month.
`getMonthExpenses` uses date-fns `startOfMonth` and `endOfMonth` to create
the month interval, parses each expense date with `new Date`, and retains
expenses within the interval, including its endpoints.

**Time-zone detail:** `new Date(month + "-01")` parses a date-only ISO string,
while date-fns month boundaries use local time. Expense dates are also parsed
as JavaScript dates. The local time zone can therefore affect month
boundaries and which dates fall in them, especially around midnight and in
time zones west of UTC. Direct callers should supply a valid `yyyy-MM` and
valid expense dates; these report functions do not validate them.

### 2. Build the insight data

`generateReportInsightsData(monthExpenses, monthDate)` returns a
`ReportInsights` object:

| Field | Calculation |
| --- | --- |
| `total` | Sum of all filtered expense amounts. |
| `categoryTotals` | Sum of amounts grouped by the exact category string. Only categories present in the filtered expenses are added. |
| `categoryPercentages` | For each category, `(category amount / total) * 100`, sorted by percentage descending. |
| `topCategory` | Category and amount from the largest category total. With no categories, the helper returns `Other` and `0`. |
| `dailyAvg` | Total divided by the number of calendar days in the month, not by the number of days with expenses. |
| `totalTransactions` | Number of filtered expense records, not the number of categories or spending days. |

When category totals tie, the implementation sorts by amount and takes the
first entry; there is no separate alphabetical tie-breaker. Percentages and
averages are calculated from the original numbers, with display formatting
applied later.

### 3. Select the insight and format the report

`generateReportInsights` selects the locale's `monthly` translations. If
`total === 0`, it immediately returns the localized empty message rather
than displaying category statistics. An empty expense list has no category
percentage entries; directly supplied zero-valued categories can produce
non-finite intermediate percentages, but the zero-total report still takes
the empty branch. Normal form/import validation requires a positive amount.

For a nonzero total, the top category percentage determines the message:

| Top category share | Variant |
| --- | --- |
| `> 50%` | `high` |
| `> 40%` and `<= 50%` | `medium` |
| `> 30%` and `<= 40%` | `low` |
| `<= 30%` | `balanced` |

The thresholds are in [constants.ts](../src/lib/constants.ts). The
unrounded percentage is used for the decision, so a displayed rounded value
does not necessarily identify the branch at a boundary.

The report function formats:

- The month name with date-fns.
- Amounts with `formatCurrency`, using the provided currency code and the
  locale's Intl setting, with up to two fractional digits.
- Percentages with one fixed decimal in English or up to one localized
  decimal in Arabic.
- The transaction count using `Intl.PluralRules` and locale-specific forms.
- Category names using the existing Arabic category lookup when the locale is
  Arabic; English category names are used as recorded.

It generates a row for each category, joins the rows in descending percentage
order, and passes those rows and the other formatted values to
`reportTranslations[locale].monthly.template`.

## Worked example

Assume the selected interval is October 2026 and contains:

| Category | Amount |
| --- | ---: |
| Food | 150 |
| Transport | 100 |
| Food | 50 |

The result before formatting is:

```text
total                 = 150 + 100 + 50 = 300
categoryTotals        = { Food: 200, Transport: 100 }
topCategory           = Food, 200
Food percentage       = 200 / 300 * 100 = 66.666...
Transport percentage  = 100 / 300 * 100 = 33.333...
dailyAvg              = 300 / 31 = 9.677...
totalTransactions     = 3
spending variant      = high
```

With English and USD, the report displays the total as `$300`, the daily
average as `$9.68`, and category percentages as `66.7%` and `33.3%`. The
`high` message is selected because the actual top share exceeds 50%.

## Output and limitations

The returned report is a plain string, not structured data or rendered
Markdown. The UI displays it with preserved whitespace; `**` markers remain
literal text. The template supplies the title, summary, category insight and
breakdown. See [report-translations.ts](../src/domain/report-translations.ts)
for the exact text and [aggregate.test.ts](../src/domain/tests/aggregate.test.ts)
for English behavior tests.

To add a new computed statistic, add it to the insight data and calculation,
then pass its formatted value through the typed report template. Keep
calculations independent from translated wording and update the relevant
domain tests.
