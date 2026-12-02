# Localization architecture

## Contents

- [1. Supported languages](#1-supported-languages)
- [2. Project structure](#2-project-structure)
- [3. Core architecture and request flow](#3-core-architecture-and-request-flow)
  - [3.1 Reports](#31-reports)
    - [3.1.1 Report controls and generation](#311-report-controls-and-generation)
    - [3.1.2 Locale changes](#312-locale-changes)
  - [3.2 SEO](#32-seo)
- [4. Scaling the architecture](#4-scaling-the-architecture)
  - [4.1 Registering a locale](#41-registering-a-locale)
  - [4.2 Adding translation resources](#42-adding-translation-resources)
  - [4.3 Extending namespaces and types](#43-extending-namespaces-and-types)
  - [4.4 Routing and locale preference](#44-routing-and-locale-preference)
  - [4.5 Direction and formatting](#45-direction-and-formatting)
  - [4.6 Localizing reports](#46-localizing-reports)
  - [4.7 Localized SEO](#47-localized-seo)
  - [4.8 Validation and release](#48-validation-and-release)

## 1. Supported languages

| Language | Locale | Native name | Direction | Intl locale | Date-fns locale |
|---|---|---|---|---|---|
| English | `en` | English | LTR | `en-US` | `en-US` |
| Arabic | `ar` | العربية | RTL | `ar-EG` | `ar` |

## 2. Project structure

```text
src/
├── i18n/
│   ├── config.ts
│   ├── index.ts
│   ├── locales.ts
│   ├── resources/
│   │   ├── en/*.json
│   │   └── ar/*.json
│   ├── tests/
│   │   ├── helpers/
│   │   └── resource-parity.test.ts
│   ├── types/i18next.d.ts
│   ├── use-localization.ts
│   └── utils/
│       ├── direction.ts
│       └── formatters.ts
├── routes/
│   ├── index.tsx
│   └── $locale/
│       ├── route.tsx
│       └── index.tsx
├── components/localization-error.tsx
└── hooks/use-localized-report.ts
```

## 3. Core architecture and request flow

```mermaid
flowchart TD
    A[Request a URL] --> B{URL has a locale prefix?}
    B -- No --> C[Read saved locale or use default]
    C --> D[Redirect to localized URL]
    B -- Yes --> E[Validate locale against registry]
    E -- Invalid --> F[Not-found response]
    E -- Valid --> G[Resolve namespaces required by matched routes]
    G --> H[Load requested locale resources and English fallback]
    H --> I{Resources loaded?}
    I -- No --> J[Localized loading-error boundary]
    I -- Yes --> K[Activate language and synchronize document]
    K --> L[Render localized route]
    L --> M[User changes language]
    M --> N[Navigate to same route under selected locale]
    N --> E
```

### 3.1 Reports

```mermaid
flowchart TD
    A[User requests a report] --> B[Load reportText for active locale]
    B --> C{Resources loaded?}
    C -- No --> D[Log failure and show notification]
    C -- Yes --> E[Calculate report metrics]
    E --> F[Format values with locale-aware Intl]
    F --> G[Select translated template and plural forms]
    G --> H[Interpolate values into report text]
    H --> I[Display localized report]
    J[User changes locale] --> K[Clear current report]
    K --> L[Cancel pending generation]
```

#### 3.1.1 Report controls and generation

- Report controls and status messages are translated with the route's regular
  namespaces.
- Report templates live in a separate namespace that loads when generation is
  requested.
- The report domain calculates and formats values; i18next supplies the
  localized wording and interpolates those values into the template.

#### 3.1.2 Locale changes

- When the active locale changes, the report hook clears the displayed text
  and resets its generating state.
- It invalidates in-flight generation and clears pending timers, preventing a
  report created for the previous locale from appearing afterward.

### 3.2 SEO

- When a locale becomes active, update the document's:
  - `lang` and `dir` attributes.
  - Translated title and description.
  - Canonical URL and applicable alternate-language links.
- Publish an alternate link only when that route exists in its target locale.

> **Note:** The app is client-rendered. Crawlers that do not execute JavaScript
> may not receive localized metadata; server rendering or prerendering is
> needed for that case.

## 4. Scaling the architecture

### 4.1 Registering a locale

1. Add the locale code, native display name, text direction, Intl locale and
   date-fns locale to the central registry.
2. Use that registry as the source for locale validation and selector options.
3. Keep the locale identifier consistent across URLs, resource directory
   names and i18next.

### 4.2 Adding translation resources

1. Create a resource directory for the locale.
2. Add a JSON file for every existing namespace.
3. Use English resources as the structural reference; retain the same keys,
   nested shape, interpolation variables and meaning.
4. Translate metadata, shared UI, validation messages, preset categories and
   report copy, not only visible page text.
5. Ask a fluent reviewer to check wording and context.

### 4.3 Extending namespaces and types

For each new content domain:

1. Add the namespace to the central namespace list.
2. Add the namespace resource file for every supported locale.
3. Request the namespace from each route or feature that uses it.
4. Extend the i18next type augmentation from the English resource shape.
5. Keep the namespace list, route loading, resource files and types in sync.

> **Reason:** Matching resource and type definitions keep translation calls
> checked and prevent missing namespaces from silently reaching the UI.

### 4.4 Routing and locale preference

1. Keep localized routes under the same route structure beneath the locale
   prefix.
2. Ensure the locale is accepted by the central validator and appears in the
   language selector.
3. Keep the unprefixed entry route behavior: redirect to a valid saved locale
   preference or the default locale.
4. Continue treating unsupported URL prefixes as not-found routes.
5. Test direct navigation, refresh, browser history and language changes.
6. Preserve the current route, search parameters and fragment when changing
   locales.

### 4.5 Direction and formatting

1. Set the locale's correct writing direction, Intl locale and date-fns locale.
2. Use logical CSS properties and direction-aware placement for right-to-left
   layouts.
3. Use native `Intl` formatters for dates, numbers and currency.
4. Keep the selected currency independent from the active language.
5. Preserve user-entered text and isolate it when embedded in text with a
   different writing direction.

### 4.6 Localizing reports

1. Add translated monthly and comparison templates, including every variant.
2. Add all count-sensitive forms required by the locale's
   `Intl.PluralRules`.
3. Preserve interpolation variables used by report calculations.
4. Keep calculations independent from translated wording.
5. Verify locale changes clear displayed reports and cancel stale generation.

### 4.7 Localized SEO

1. Provide translated title and description values for the locale.
2. For every localized route, ensure canonical and alternate-language URLs
   point to valid pages.
3. Use registered locale codes in alternate-language URLs.
4. Do not publish an alternate link for a route unavailable in that language.

### 4.8 Validation and release

1. Run the resource-parity test to check namespace keys, plural categories
   and interpolation placeholders:

```sh
npx vitest run src/i18n/tests/resource-parity.test.ts
```

2. Run the relevant unit and browser tests.
3. Verify direct URLs, redirects, language switching, document metadata and
   direction, formatting, plural behavior, missing-resource handling and
   report generation.
4. Review right-to-left layouts where applicable.
5. Confirm the locale's resource chunks load and are cached as expected.
