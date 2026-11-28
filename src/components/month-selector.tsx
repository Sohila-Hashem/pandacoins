import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { useI18n } from "@/i18n";

interface MonthSelectorProps {
  readonly availableMonths: string[];
  readonly selectedMonth: string;
  readonly setSelectedMonth: (month: string) => void;
}

export function MonthSelector({ availableMonths, selectedMonth, setSelectedMonth }: MonthSelectorProps) {
  const { t, formatDate } = useI18n();

  return (
    <Select value={selectedMonth} onValueChange={setSelectedMonth}>
      <SelectTrigger className="flex-1" aria-label={t("selectMonth")}>
        <SelectValue placeholder={t("selectMonth")} />
      </SelectTrigger>
      <SelectContent>
        {availableMonths.length === 0 ? (
          <SelectItem value="none" disabled>
            {t("noExpensesYet")}
          </SelectItem>
        ) : (
          availableMonths.map((month) => (
            <SelectItem key={month} value={month}>
              {formatDate(new Date(month + "-01"), "MMMM yyyy")}
            </SelectItem>
          ))
        )}
      </SelectContent>
    </Select>
  );
}