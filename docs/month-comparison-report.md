# Month comparison report

The month comparison report compares the selected month's spending with the
immediately preceding calendar month. It calculates totals, differences and
transaction counts, selects a verdict, and fills a locale-specific text
template. The calculation is deterministic and does not use an AI model or
remote service.

For the single-month category breakdown, see the
[monthly aggregate report](./monthly-report.md). For translation details, see
the [localization guide](./localization.md).

## Entry point and inputs

[MonthComparison](../src/components/month-comparison.tsx) receives the
current expense array and selected currency. It:

1. Derives unique `yyyy-MM` values from the expense dates, sorted newest
   first, and presents them in the month selector.
2. Requires the user to select a month before enabling Compare.
3. Shows a loading state, waits 1.5 seconds, and calls
   `generateMonthComparison(expenses, selectedMonth, currency.code, locale)`.
   The delay is a UI simulation, not an AI request.
4. Stores and displays the returned string.

The selected month comes from months represented in the expense array; the
previous month need not contain any expenses. The report uses the full array
passed to the component, not the expense table's category or pagination
filters. Direct callers can supply another month.

Amounts are summed as recorded. The selected currency code controls their
display and does not convert them. The optional domain `locale` defaults to
`en`.

## Calculation pipeline

The implementation is in [compare.ts](../src/domain/compare.ts):

```text
generateMonthComparison
  -> generateMonthComparisonData
       -> identify the preceding month
       -> getMonthExpenses for each month
       -> getMonthTotal for each month
       -> calculate counts, difference and percentage
  -> generateMonthComparisonReport
       -> select verdict and transaction message
       -> format and fill locale-specific template
```

### 1. Select both months

`generateMonthComparisonData` constructs a date from the selected `yyyy-MM`
and uses date-fns `subMonths` to identify the preceding calendar month,
including across a year boundary. It uses `getMonthExpenses` from
[aggregate.ts](../src/domain/aggregate.ts) to filter the same input array
independently for each month. The helper uses inclusive local month
boundaries.

JavaScript parses `new Date(month + "-01")` as a date-only ISO string while
date-fns uses local time for its month operations. Time zone differences can
affect the month selected and boundary dates, especially west of UTC.
Direct callers are responsible for providing valid months and expense
dates. See the [monthly report](./monthly-report.md) for the shared
filtering details.

### 2. Calculate comparison data

The function returns `MonthComparisonData`:

| Field | Calculation |
| --- | --- |
| `selectedTotal` | Sum of amounts in the selected month. |
| `previousTotal` | Sum of amounts in the preceding month. |
| `selectedTransactions` | Number of selected-month expense records. |
| `previousTransactions` | Number of previous-month expense records. |
| `difference` | `selectedTotal - previousTotal`; positive means spending increased. |
| `percentChange` | `(difference / previousTotal) * 100` when `previousTotal > 0`; otherwise `0`. |

The `0` in `percentChange` for a nonpositive previous total is a
division-by-zero safeguard in the data object, **not** a meaningful
percentage increase from zero. The report checks for a zero previous total
before using that value for its verdict.

### 3. Choose the verdict

`generateMonthComparisonReport` selects the locale's comparison translations
and evaluates the cases in this order:

1. If both totals are zero, return `empty` immediately. No numeric breakdown
   or transaction verdict is added.
2. If the previous total is zero and the selected total is nonzero, use
   `noPreviousSpending`. The report does not claim a percentage change.
3. If the absolute percentage change is below 5%, use `unchanged`.
4. Otherwise, use an increase sentence if `difference > 0`; otherwise use a
   decrease sentence. Append a variant based on the absolute change:

   | Absolute percentage change | Variant |
   | --- | --- |
   | `> 30%` | `high` |
   | `> 15%` and `<= 30%` | `medium` |
   | `>= 5%` and `<= 15%` | `low` |

For example, exactly 5% uses `low`, exactly 15% uses `low`, and exactly 30%
uses `medium`. The unrounded value determines the branch; the displayed
percentage is formatted afterward.

The transaction verdict is independent of the spending verdict: it is
`more`, `fewer` or `same` according to the two transaction counts.

### 4. Format and assemble

The report function formats the two month names, totals, difference,
percentage and counts for the selected locale. Currency formatting uses the
provided currency code and up to two fractional digits. Negative differences
use a negative currency amount; zero and positive differences are prefixed
with `+`. English percentages use one fixed decimal place; Arabic uses
localized digits and up to one fractional digit. Counts use
`Intl.PluralRules` and locale-specific count forms.

These values, the selected verdict and the transaction verdict are passed to
`reportTranslations[locale].comparison.template`. The resulting string
contains the month labels, numeric breakdown, verdict and transaction section.

## Worked example

Assume the selected month has three expenses totaling 300 and the preceding
month has two expenses totaling 200:

```text
selectedTotal         = 300
previousTotal         = 200
selectedTransactions  = 3
previousTransactions  = 2
difference            = 300 - 200 = 100
percentChange         = 100 / 200 * 100 = 50
spending verdict      = increase + high
transaction verdict   = more
```

For English and USD, the numbers section shows `$300`, `$200`, and `+$100`;
the verdict says spending is `50.0%` more than the previous month and uses
the `high` increase message. The transaction section shows three versus two
expenses and selects the `more` message.

If the selected month instead totals zero and the previous month totals
200, the difference is `-200` and the change is `-100%`; the report selects
the `high` decrease message. If the previous total is zero and the selected
total is positive, it explains that a percentage cannot be calculated.
Although direct calls can compare a selected month with no expenses, the UI
month selector normally lists only months with recorded expenses.

## Output and limitations

The report is a plain string displayed with preserved whitespace; the `**`
markers are literal text, not rendered Markdown. If both totals are zero,
the empty message is based on totals, not a separate check of transaction
counts. The report functions do not validate input data or currency codes.

See [report-translations.ts](../src/domain/report-translations.ts) for exact
wording and [compare.test.ts](../src/domain/tests/compare.test.ts) for
English behavior tests. When adding a comparison metric or verdict, update
the data calculation, selection logic, typed template inputs and applicable
domain tests together.
