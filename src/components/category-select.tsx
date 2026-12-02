import { Fragment } from "react";
import { Tag } from "lucide-react";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { CATEGORY_GROUPS } from "@/domain/expense";
import { getIntlLocale } from "@/i18n/locales";
import { useTranslation } from "react-i18next";
import { useLocalization } from "@/i18n/use-localization";

interface CategorySelectProps {
	readonly value: string;
	readonly onValueChange: (value: string) => void;
	readonly customCategories?: string[];
	readonly showAllOption?: boolean;
	readonly placeholder?: string;
	readonly id?: string;
	readonly triggerClassName?: string;
}

export function CategorySelect({
	value,
	onValueChange,
	customCategories = [],
	showAllOption = false,
	placeholder,
	id,
	triggerClassName,
}: CategorySelectProps) {
	const { t } = useTranslation([
		"customCategories",
		"expenses",
		"presetCategories",
	]);
	const { locale, translateCategory } = useLocalization();
	const categoryPlaceholder =
		placeholder ?? t("customCategories:selectCategory");

	return (
		<Select value={value} onValueChange={onValueChange}>
			<SelectTrigger
				id={id}
				className={triggerClassName}
				aria-label={categoryPlaceholder}
			>
				<SelectValue
					aria-label={t("customCategories:selectCategory")}
					placeholder={categoryPlaceholder}
				/>
			</SelectTrigger>
			<SelectContent>
				{showAllOption && (
					<>
						<SelectItem value="all">{t("expenses:allCategories")}</SelectItem>
						<SelectSeparator />
					</>
				)}
				{customCategories.length > 0 && (
					<>
						<SelectGroup>
							<SelectLabel className="flex items-center gap-1.5">
								<Tag className="size-3" />
								{t("customCategories:myCategories")}
							</SelectLabel>
							{[...customCategories]
								.sort((a, b) => a.localeCompare(b, getIntlLocale(locale)))
								.map((cat) => (
									<SelectItem key={cat} value={cat}>
										<bdi dir="auto">{cat}</bdi>
									</SelectItem>
								))}
						</SelectGroup>
						<SelectSeparator />
					</>
				)}
				{CATEGORY_GROUPS.map(({ label, categories }, index) => (
					<Fragment key={label}>
						{index > 0 && <SelectSeparator />}
						<SelectGroup>
							<SelectLabel className="font-semibold text-foreground">
								{t(`presetCategories:${label}`)}
							</SelectLabel>
							{[...categories]
								.sort((a, b) => a.localeCompare(b, getIntlLocale(locale)))
								.map((category) => (
									<SelectItem key={category} value={category}>
										{translateCategory(category)}
									</SelectItem>
								))}
						</SelectGroup>
					</Fragment>
				))}
			</SelectContent>
		</Select>
	);
}
