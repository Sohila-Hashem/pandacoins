# PandaCoins

![CI](https://img.shields.io/github/actions/workflow/status/sohila-hashem/pandacoins/ci.yml?branch=main&label=CI%20%7C%20Tests&style=flat-square)
![Coverage](https://img.shields.io/codecov/c/github/sohila-hashem/pandacoins?style=flat-square)

![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black&style=flat-square)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white&style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white&style=flat-square)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white&style=flat-square)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?logo=playwright&logoColor=white&style=flat-square)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?logo=pwa&logoColor=white&style=flat-square)

A minimalistic expense tracker and analyzer that turns your spending into clear monthly and month-to-month insights, so you can finally answer: "Where does it all go?" PandaCoins helps you track your coins!

## Problem

I have always struggled by the end of every month because I don’t know _where my money went_. PandaCoins was born to solve this. Existing expense-tracking apps and platforms are either too complex or not free.

## Solution

I built a minimalistic expense tracker and analyzer that allows users to:

- Track expenses in a clean, table-based format
- Categorize transactions
- Generate natural-language explanations of spending behavior
- quickly skim through monthly expense summaries
- Support multiple currencies and custom categories
- **Import/Export**: Easily move your data in and out via CSV for backups or migrations.
- **Installable PWA**: Access PandaCoins instantly from your home screen with offline support.
- **Localization**: Use the app in English or Arabic, with right-to-left layout and locale-aware dates and amounts.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, TanStack Router, Tailwind CSS, and shadcn/ui.
- **Forms and localization:** React Hook Form, Zod, and i18next (English and Arabic).
- **Data:** Browser localStorage, with CSV import/export handled in a Web Worker.
- **PWA:** Vite PWA Plugin for installation and offline support.
- **Testing:** Vitest, React Testing Library, and Playwright.

Codecov targets 80% project coverage with a 1% tolerance and 90% patch coverage, as configured in [codecov.yml](./codecov.yml).

There is no backend; expenses and preferences are stored in the browser.

## References

- **Localization:** [Localization architecture and guide](./docs/localization.md)
- **Reports:** [Monthly report](./docs/monthly-report.md), [month comparison report](./docs/month-comparison-report.md)
- **Error monitoring:** [Sentry usage guidelines](./docs/sentry-use-guidline.md)

## Getting Started (Dev Setup)

### Prerequisites

- Node.js **v22.17.0** or higher
- npm **v11.8.0** or higher

### Installation

1. Clone the repository:

```bash
git clone https://github.com/sohila-hashem/pandacoins.git
```

2. Navigate to the project directory:

```bash
cd pandacoins
```

3. Install dependencies:

```bash
npm install
```

4. Run the development server:

```bash
npm run dev
```

5. Open http://localhost:5000 in your browser to see the app.

Run `npm run build` to format the source, end-to-end tests, and root TypeScript
and HTML files with Prettier before building. Run `npm run format` to format
those files without building. The generated router file is excluded.
