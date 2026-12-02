import { useState, useMemo } from "react";
import { FileText, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/loading-spinner";
import { type Currency } from "@/lib/constants";
import { type Expense, getAvailableMonths } from "@/domain/expense";
import { generateMonthlyReport } from "@/domain/aggregate";
import { MonthSelector } from "./month-selector";
import { useTranslation } from "react-i18next";
import { useLocalization } from "@/i18n/use-localization";
import { useLocalizedReport } from "@/hooks/use-localized-report";

interface MonthlyReportProps {
	expenses: Expense[];
	currency: Currency;
}

export function MonthlyReport({
	expenses,
	currency,
}: Readonly<MonthlyReportProps>) {
	const { t } = useTranslation(["reports"]);
	const { locale } = useLocalization();
	const [selectedMonth, setSelectedMonth] = useState<string>("");
	const { result: report, isGenerating, generate } = useLocalizedReport(locale);

	const availableMonths = useMemo(() => {
		return getAvailableMonths(expenses);
	}, [expenses]);

	const handleGenerateReport = () => {
		if (!selectedMonth) return;

		void generate(() =>
			generateMonthlyReport(expenses, selectedMonth, currency.code, locale),
		);
	};

	return (
		<motion.div
			className="h-full"
			role="region"
			aria-label={t("reports:monthlyReport")}
			initial={{ opacity: 0, scale: 0.95 }}
			animate={{ opacity: 1, scale: 1 }}
			transition={{ duration: 0.5, delay: 0.2 }}
		>
			<div className="h-full">
				<Card className="p-4 sm:p-6 h-full flex flex-col">
					<div className="space-y-4">
						<motion.div
							className="flex items-center gap-2"
							initial={{ x: -20, opacity: 0 }}
							animate={{ x: 0, opacity: 1 }}
							transition={{ delay: 0.3 }}
						>
							<motion.div
								animate={{ rotate: [0, 5, -5, 0] }}
								transition={{
									duration: 2,
									repeat: Infinity,
									ease: "easeInOut",
								}}
							>
								<FileText className="h-5 w-5 text-primary" />
							</motion.div>
							<h2 className="text-lg font-semibold">
								{t("reports:monthlyReport")}
							</h2>
						</motion.div>

						<p className="text-sm text-muted-foreground">
							{t("reports:monthlyReportDescription")}
						</p>

						<div className="flex flex-col sm:flex-row gap-3">
							<MonthSelector
								availableMonths={availableMonths}
								selectedMonth={selectedMonth}
								setSelectedMonth={setSelectedMonth}
							/>

							<Button
								onClick={handleGenerateReport}
								disabled={!selectedMonth || isGenerating}
								className="hover:bg-primary"
							>
								{isGenerating ? (
									<>
										<Sparkles className="me-2 h-4 w-4 animate-spin" />
										{t("reports:generate")}
									</>
								) : (
									<>
										<Sparkles className="me-2 h-4 w-4" />
										{t("reports:generate")}
									</>
								)}
							</Button>
						</div>

						{isGenerating && (
							<div className="py-8 flex flex-col items-center gap-3">
								<LoadingSpinner />
								<p className="text-sm text-muted-foreground">
									{t("reports:analyzingSpending")}
								</p>
							</div>
						)}

						{!isGenerating && report && (
							<motion.div
								className="mt-4 p-4 rounded-lg bg-accent/30 border border-accent"
								initial={{ opacity: 0, y: 20 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.5 }}
							>
								<p className="whitespace-pre-wrap text-sm leading-relaxed">
									{report}
								</p>
							</motion.div>
						)}

						{!isGenerating && !report && selectedMonth && (
							<motion.div
								className="py-8 text-center text-muted-foreground text-sm"
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								transition={{ delay: 0.2 }}
							>
								{t("reports:clickGenerateReport")}
							</motion.div>
						)}
					</div>
				</Card>
			</div>
		</motion.div>
	);
}
