import { expect, test } from "@playwright/test";

test.beforeEach(async ({ context }) => {
	await context.clearCookies();
});

test("redirects an unprefixed URL to English when no locale has been saved", async ({
	page,
}) => {
	await page.goto("/#features");

	await expect(page).toHaveURL(/\/en#features$/);
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});

test("uses the last visited locale for unprefixed URLs", async ({ page }) => {
	await page.goto("/ar");
	await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

	await page.goto("/");

	await expect(page).toHaveURL(/\/ar\/?$/);
	await expect(page.getByText("إدارة النفقات")).toBeVisible();
});

test("does not render the app for an unsupported locale prefix", async ({
	page,
}) => {
	await page.goto("/fr");

	await expect(page).toHaveURL(/\/en\/fr$/);
	await expect(
		page.getByRole("heading", { name: "Where did this page go?" }),
	).toBeVisible();
	await expect(page).toHaveTitle("Page not found - PandaCoins");
	await expect(page.getByRole("form", { name: "Add Expense" })).toHaveCount(0);
});

test("switches language in the SPA while preserving search, fragment, and history", async ({
	page,
}) => {
	await page.goto("/en?source=test#features");
	const marker = await page.evaluate(() => {
		const key = "__localization_navigation_test__";
		(window as unknown as Record<string, unknown>)[key] = true;
		return key;
	});
	await page.getByRole("button", { name: "Open customization" }).click();
	await page.getByRole("combobox", { name: "Language" }).click();
	await page.getByRole("option", { name: "العربية" }).click();

	await expect(page).toHaveURL(/\/ar\?source=test#features$/);
	await expect(page.locator("html")).toHaveAttribute("lang", "ar");
	await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
	expect(
		await page.evaluate(
			(key) => (window as unknown as Record<string, unknown>)[key],
			marker,
		),
	).toBe(true);
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
		"href",
		"https://pandacoins.vercel.app/ar",
	);
	await expect(page.locator('link[hreflang="en"]')).toHaveAttribute(
		"href",
		"https://pandacoins.vercel.app/en",
	);
	await page.goBack();
	await expect(page).toHaveURL(/\/en\?source=test#features$/);
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
	await page.goForward();
	await expect(page.locator("html")).toHaveAttribute("lang", "ar");
	await page.reload();
	await expect(page.locator("html")).toHaveAttribute("lang", "ar");
});

test("a superseded locale load cannot change the active language", async ({
	page,
}) => {
	await page.goto("/en");
	await expect(
		page.getByRole("button", { name: "Open customization" }),
	).toBeVisible();
	let release!: () => void;
	let started!: () => void;
	const blocked = new Promise<void>((resolve) => {
		release = resolve;
	});
	const requested = new Promise<void>((resolve) => {
		started = resolve;
	});
	const resourcePattern =
		/\/(?:assets\/locales|src\/i18n\/resources)\/.*settings.*\.(?:js|json)/;
	await page.route(resourcePattern, async (route) => {
		started();
		await blocked;
		await route.continue();
	});

	try {
		await page.getByRole("button", { name: "Open customization" }).click();
		await page.getByRole("combobox", { name: "Language" }).click();
		await page.getByRole("option", { name: "العربية" }).click();
		await requested;
		await page.goBack();
		const response = page.waitForResponse(resourcePattern);
		release();
		await response;
	} finally {
		release();
	}

	await expect(page).toHaveURL(/\/en$/);
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
	await expect(
		page.getByRole("dialog", { name: "Customization" }),
	).toBeVisible();
	await expect
		.poll(
			async () =>
				(await page.context().cookies()).find(
					(cookie) => cookie.name === "locale",
				)?.value,
		)
		.toBe("en");
});

test("loads report text only when a report is generated", async ({ page }) => {
	await page.addInitScript(() =>
		localStorage.setItem(
			"expenses",
			JSON.stringify([
				{
					id: "1",
					date: "2026-02-15T10:00:00.000Z",
					amount: 50,
					category: "Food",
					description: "Lunch",
				},
			]),
		),
	);
	const reportResources: string[] = [];
	page.on("request", (request) => {
		if (/\/reportText(?:-|\.json)/.test(request.url()))
			reportResources.push(request.url());
	});
	await page.goto("/en");
	const report = page.getByRole("region", { name: "Monthly Report" });
	await expect(report).toBeVisible();
	expect(reportResources).toHaveLength(0);
	await report.getByRole("combobox", { name: "Select a month" }).click();
	await page.getByRole("option", { name: "February 2026" }).click();
	await report.getByRole("button", { name: "Generate" }).click();
	await expect(report.getByText(/Money Snapshot/)).toBeVisible();
	expect(reportResources.length).toBeGreaterThan(0);
});

test("reports a failure to load report text instead of remaining busy", async ({
	page,
}) => {
	await page.addInitScript(() =>
		localStorage.setItem(
			"expenses",
			JSON.stringify([
				{
					id: "1",
					date: "2026-02-15T10:00:00.000Z",
					amount: 50,
					category: "Food",
					description: "Lunch",
				},
			]),
		),
	);
	await page.route(/\/reportText(?:-|\.json)/, (route) => route.abort());
	await page.goto("/en");
	const report = page.getByRole("region", { name: "Monthly Report" });
	await report.getByRole("combobox", { name: "Select a month" }).click();
	await page.getByRole("option", { name: "February 2026" }).click();
	await report.getByRole("button", { name: "Generate" }).click();
	await expect(
		page.getByText(
			"Could not generate the report. Please refresh and try again.",
		),
	).toBeVisible();
	await expect(report.getByRole("button", { name: "Generate" })).toBeEnabled();
});

test("shows a recoverable error when a locale resource fails to load", async ({
	page,
}) => {
	const resource =
		/\/(?:assets\/locales|src\/i18n\/resources)\/.*settings.*\.(?:js|json)/;
	await page.route(resource, (route) => route.abort());
	await page.goto("/ar");
	await expect(page.getByRole("alert")).toContainText("تعذر تحميل هذه الصفحة");
	await page.unroute(resource);
	await page.getByRole("button", { name: "حاول مرة أخرى" }).click();
	await expect(page.getByText("إدارة النفقات")).toBeVisible();
});

test("supports keyboard language switching and isolates user-entered text", async ({
	page,
}) => {
	await page.addInitScript(() =>
		localStorage.setItem(
			"expenses",
			JSON.stringify([
				{
					id: "1",
					date: "2026-02-15T10:00:00.000Z",
					amount: 50,
					category: "Food",
					description: "Lunch 123",
				},
			]),
		),
	);
	await page.goto("/en");
	await page.getByRole("button", { name: "Open customization" }).click();
	const language = page.getByRole("combobox", { name: "Language" });
	await language.focus();
	await page.keyboard.press("Enter");
	const arabic = page.getByRole("option", { name: "العربية" });
	await expect(arabic).toBeVisible();
	await page.keyboard.press("End");
	await expect(arabic).toBeFocused();
	await page.keyboard.press("Enter");
	await expect(page.locator("html")).toHaveAttribute("lang", "ar");
	await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
	await page.keyboard.press("Escape");
	await expect(page.getByText("Lunch 123", { exact: true })).toHaveAttribute(
		"dir",
		"auto",
	);
	const description = page.locator(
		'input[name="description"], input#description',
	);
	await expect(description).toHaveAttribute("dir", "auto");
	await expect(description).toHaveCSS("text-align", "right");
	await description.fill("Coffee");
	await expect(description).toHaveCSS("direction", "ltr");
	await expect(description).toHaveCSS("text-align", "start");
});

test("does not advertise nonexistent localized pages", async ({ page }) => {
	await page.goto("/en/does-not-exist");
	await expect(
		page.getByRole("heading", { name: "Where did this page go?" }),
	).toBeVisible();
	await page.getByRole("link", { name: "Back to homepage" }).click();
	await expect(page).toHaveURL(/\/en\/?$/);
	await page.goBack();
	await expect(
		page.locator('link[rel="canonical"], link[hreflang]'),
	).toHaveCount(0);
});
