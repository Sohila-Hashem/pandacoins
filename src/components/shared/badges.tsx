import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";

export function BetaBadge() {
	const { t } = useTranslation(["sharedUi"]);
	return (
		<Badge variant="outline" className="border-orange-500 text-orange-500">
			{t("sharedUi:beta")}
		</Badge>
	);
}

export function NewFeatureBadge() {
	const { t } = useTranslation(["sharedUi"]);
	return (
		<Badge variant="outline" className="border-emerald-500 text-emerald-500">
			{t("sharedUi:new")}
		</Badge>
	);
}

export function ProBadge() {
	const { t } = useTranslation(["sharedUi"]);
	return (
		<Badge variant="outline" className="border-purple-500 text-purple-500">
			{t("sharedUi:pro")}
		</Badge>
	);
}

export function FreeBadge() {
	const { t } = useTranslation(["sharedUi"]);
	return (
		<Badge variant="outline" className="border-gray-500 text-gray-500">
			{t("sharedUi:free")}
		</Badge>
	);
}

export function ComingSoonBadge() {
	const { t } = useTranslation(["sharedUi"]);
	return (
		<Badge variant="outline" className="border-sky-500 text-sky-500">
			{t("sharedUi:comingSoon")}
		</Badge>
	);
}
