import { Separator } from "@/components/ui/separator";
import { useI18n } from "@/i18n";

export function Footer() {
    const { t, formatNumber } = useI18n();

    return (
        <footer className="border-t py-12 bg-accent/5">
            <div className="container mx-auto px-4 text-center text-sm text-muted-foreground max-w-xl">
                <div className="flex justify-center gap-4 mb-6">
                    <img src="/favicon.png" alt="PandaCoins" className="w-12 h-12 opacity-80 cursor-pointer" />
                </div>
                <p className="mb-4">
                    {t("privacyFooter")}
                </p>
                <Separator decorative className="my-6 w-1/3 mx-auto" />
                <p className="flex items-center justify-center text-sm italic">
                    @{formatNumber(new Date().getFullYear(), { useGrouping: false })} <span className="font-bold text-primary px-1"><a href="https://github.com/sohila-hashem" target="_blank" rel="noopener noreferrer">StormCode</a></span>. {t("allRightsReserved")}
                </p>
            </div>
        </footer>
    )
}