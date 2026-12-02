import { render, screen } from "@testing-library/react";
import { Footer } from "@/components/shared/footer";
import i18n from "@/i18n";
import { describe, it, expect } from "vitest";

describe("Footer", () => {
	it("renders a footer element", () => {
		render(<Footer />);
		expect(screen.getByRole("contentinfo")).toBeInTheDocument();
	});

	it("renders the privacy statement", () => {
		render(<Footer />);
		expect(
			screen.getByText(/Your transparency and privacy are our top priorities/i),
		).toBeInTheDocument();
	});

	it("renders the Sohila Hashem attribution link", () => {
		render(<Footer />);
		const link = screen.getByRole("link", { name: /Sohila Hashem/i });
		expect(link).toBeInTheDocument();
		expect(link).toHaveAttribute("href", "https://github.com/sohila-hashem");
		expect(link).toHaveAttribute("target", "_blank");
		expect(link).toHaveAttribute("dir", "ltr");
		expect(link.closest("span")).toHaveClass("block");
		expect(screen.getByText("All rights reserved")).toBeInTheDocument();
		expect(link.closest("p")).toHaveClass("text-center");
	});

	it("renders the current year in the copyright notice", () => {
		render(<Footer />);
		const year = new Date().getFullYear().toString();
		const yearLine = screen.getByText(`@${year}`);
		expect(yearLine).toBeInTheDocument();
		expect(yearLine.closest("bdi")).toHaveClass("block");
	});

	it("localizes the year and copyright text in Arabic", async () => {
		await i18n.changeLanguage("ar");
		try {
			render(<Footer />);
			const year = new Intl.NumberFormat("ar-EG", {
				useGrouping: false,
			}).format(new Date().getFullYear());
			expect(screen.getByText(`@${year}`)).toBeInTheDocument();
			expect(screen.getByText("جميع الحقوق محفوظة")).toBeInTheDocument();
		} finally {
			await i18n.changeLanguage("en");
		}
	});

	it("renders the PandaCoins logo image", () => {
		render(<Footer />);
		const logo = screen.getByAltText("PandaCoins");
		expect(logo).toBeInTheDocument();
		expect(logo).toHaveAttribute("src", "/favicon.png");
	});
});
