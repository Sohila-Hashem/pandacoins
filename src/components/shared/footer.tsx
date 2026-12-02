import { Separator } from "@/components/ui/separator";
import { Trans, useTranslation } from "react-i18next";
import { useLocalization } from "@/i18n/use-localization";

export function Footer() {
	const { t } = useTranslation(["sharedUi"]);
	const { formatNumber } = useLocalization();

	return (
		<footer className="border-t py-8 bg-accent/5">
			<div className="container mx-auto px-4 text-center text-sm text-muted-foreground max-w-xl">
				<div className="flex justify-center gap-4 mb-4">
					<img
						src="/favicon.png"
						alt={t("sharedUi:productName")}
						className="w-12 h-12 opacity-80 cursor-pointer"
					/>
				</div>
				<p className="mb-3">{t("sharedUi:privacyFooter")}</p>
				<Separator decorative className="my-4 w-1/3 mx-auto" />
				<p className="text-center text-sm">
					<span className="block">
						<Trans
							ns="sharedUi"
							i18nKey="madeBy"
							components={{
								name: (
									<a
										dir="ltr"
										className="font-bold text-primary"
										aria-label="Sohila Hashem"
										href="https://github.com/sohila-hashem"
										target="_blank"
										rel="noopener noreferrer"
									/>
								),
							}}
						/>
					</span>
					<span className="block">{t("sharedUi:allRightsReserved")}</span>
					<bdi dir="ltr" className="block">
						@{formatNumber(new Date().getFullYear(), { useGrouping: false })}
					</bdi>
				</p>
			</div>
		</footer>
	);
}
