import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "./ui/select";
import { useTranslation } from "react-i18next";
import { useLocalization } from "@/i18n/use-localization";

interface MonthSelectorProps {
	readonly availableMonths: string[];
	readonly selectedMonth: string;
	readonly setSelectedMonth: (month: string) => void;
}

export function MonthSelector({
	availableMonths,
	selectedMonth,
	setSelectedMonth,
}: MonthSelectorProps) {
	const { t } = useTranslation(["reports"]);
	const { formatDate } = useLocalization();

	return (
		<Select value={selectedMonth} onValueChange={setSelectedMonth}>
			<SelectTrigger className="flex-1" aria-label={t("reports:selectMonth")}>
				<SelectValue placeholder={t("reports:selectMonth")} />
			</SelectTrigger>
			<SelectContent>
				{availableMonths.length === 0 ? (
					<SelectItem value="none" disabled>
						{t("reports:noExpensesYet")}
					</SelectItem>
				) : (
					availableMonths.map((month) => (
						<SelectItem key={month} value={month}>
							{formatDate(new Date(month + "-01"), {
								month: "long",
								year: "numeric",
							})}
						</SelectItem>
					))
				)}
			</SelectContent>
		</Select>
	);
}
