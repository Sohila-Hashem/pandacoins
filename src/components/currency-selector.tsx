import { DollarSign } from "lucide-react";
import { motion } from "motion/react";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { CURRENCIES, type Currency } from "@/lib/constants";
import { getIntlLocale } from "@/i18n/locales";
import { useTranslation } from "react-i18next";
import { useLocalization } from "@/i18n/use-localization";

interface CurrencySelectorProps {
	currency: Currency;
	onCurrencyChange: (currency: Currency) => void;
}

export function CurrencySelector({
	currency,
	onCurrencyChange,
}: Readonly<CurrencySelectorProps>) {
	const { t } = useTranslation(["sharedUi"]);
	const { locale } = useLocalization();
	const currencyNames = new Intl.DisplayNames([getIntlLocale(locale)], {
		type: "currency",
	});

	return (
		<motion.div
			className="flex items-center gap-2"
			initial={{ opacity: 0, y: -20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.5, delay: 0.2 }}
			whileHover={{ scale: 1.05 }}
		>
			<motion.div
				animate={{ rotate: [0, 10, -10, 0] }}
				transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
			>
				<DollarSign className="h-4 w-4 text-muted-foreground" />
			</motion.div>
			<Select
				value={currency.code}
				onValueChange={(code) => {
					const selected = CURRENCIES.find((c) => c.code === code);
					if (selected) onCurrencyChange(selected);
				}}
			>
				<SelectTrigger className="w-45" aria-label={t("sharedUi:currency")}>
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					{CURRENCIES.map((curr) => (
						<SelectItem
							key={curr.code}
							value={curr.code}
							aria-label={currencyNames.of(curr.code) ?? curr.name}
						>
							{curr.symbol} {curr.code} -{" "}
							{currencyNames.of(curr.code) ?? curr.name}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</motion.div>
	);
}
