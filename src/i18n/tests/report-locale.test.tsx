import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MonthlyReport } from "@/components/monthly-report";
import { MonthComparison } from "@/components/month-comparison";
import type { Expense } from "@/domain/expense";
import { CURRENCIES } from "@/lib/constants";
import { LocaleProvider } from "./helpers/test-locale-provider";

const expenses: Expense[] = [
	{
		id: "1",
		date: "2026-02-15T10:00:00.000Z",
		amount: 50,
		category: "Food",
		description: "",
	},
];

afterEach(() => vi.useRealTimers());

describe.each([
	{
		name: "monthly report",
		Component: MonthlyReport,
		button: "Generate",
		output: /Money Snapshot/,
	},
	{
		name: "month comparison",
		Component: MonthComparison,
		button: "Compare",
		output: /Month Comparison/,
	},
])("$name locale changes", ({ Component, button, output }) => {
	it("clears generated text and cancels pending generation", async () => {
		const user = userEvent.setup();
		const page = (locale: "en" | "ar") => (
			<LocaleProvider locale={locale}>
				<Component expenses={expenses} currency={CURRENCIES[0]} />
			</LocaleProvider>
		);
		const { rerender } = render(page("en"));
		await user.click(screen.getByRole("combobox", { name: "Select a month" }));
		await user.click(screen.getByText("February 2026"));

		vi.useFakeTimers();
		fireEvent.click(screen.getByRole("button", { name: button }));
		await act(async () => vi.advanceTimersByTimeAsync(1500));
		expect(screen.getByText(output)).toBeInTheDocument();

		rerender(page("ar"));
		expect(screen.queryByText(output)).not.toBeInTheDocument();
		rerender(page("en"));
		fireEvent.click(screen.getByRole("button", { name: button }));
		rerender(page("ar"));
		await act(async () => vi.advanceTimersByTimeAsync(1500));
		expect(screen.queryByText(output)).not.toBeInTheDocument();
		rerender(page("en"));
		expect(screen.queryByText(output)).not.toBeInTheDocument();
		expect(screen.getByRole("button", { name: button })).toBeEnabled();
	});
});
