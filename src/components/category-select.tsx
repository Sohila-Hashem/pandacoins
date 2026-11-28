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
import { CATEGORIES_SORTED } from "@/domain/expense";
import { useI18n, getIntlLocale } from "@/i18n";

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
    const { t, locale, translateCategory } = useI18n();
    const categoryPlaceholder = placeholder ?? t("selectCategory");

    return (
        <Select value={value} onValueChange={onValueChange}>
            <SelectTrigger id={id} className={triggerClassName} aria-label={categoryPlaceholder}>
                <SelectValue aria-label={t("selectCategory")} placeholder={categoryPlaceholder} />
            </SelectTrigger>
            <SelectContent>
                {showAllOption && (
                    <>
                        <SelectItem value="all">{t("allCategories")}</SelectItem>
                        {(customCategories.length > 0 || CATEGORIES_SORTED.length > 0) && (
                            <SelectSeparator />
                        )}
                    </>
                )}
                {customCategories.length > 0 && (
                    <>
                        <SelectGroup>
                            <SelectLabel className="flex items-center gap-1.5">
                                <Tag className="size-3" />
                                {t("myCategories")}
                            </SelectLabel>
                            {[...customCategories]
                                .sort((a, b) => a.localeCompare(b, getIntlLocale(locale)))
                                .map((cat) => (
                                    <SelectItem key={cat} value={cat}>
                                        {cat}
                                    </SelectItem>
                                ))}
                        </SelectGroup>
                        <SelectSeparator />
                    </>
                )}
                <SelectGroup>
                    <SelectLabel>{t("presetCategories")}</SelectLabel>
                    {CATEGORIES_SORTED.map((cat) => (
                        <SelectItem key={cat.category} value={cat.category}>
                            {translateCategory(cat.category)}
                        </SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>
    );
}
