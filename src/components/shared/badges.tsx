import { Badge } from "@/components/ui/badge"
import { useI18n } from "@/i18n"

export function BetaBadge() {
    const { t } = useI18n()
    return (
        <Badge variant="outline" className="border-orange-500 text-orange-500">{t("beta")}</Badge>
    )
}

export function NewFeatureBadge() {
    const { t } = useI18n()
    return (
        <Badge variant="outline" className="border-emerald-500 text-emerald-500">{t("new")}</Badge>
    )
}

export function ProBadge() {
    const { t } = useI18n()
    return (
        <Badge variant="outline" className="border-purple-500 text-purple-500">{t("pro")}</Badge>
    )
}

export function FreeBadge() {
    const { t } = useI18n()
    return (
        <Badge variant="outline" className="border-gray-500 text-gray-500">{t("free")}</Badge>
    )
}

export function ComingSoonBadge() {
    const { t } = useI18n()
    return (
        <Badge variant="outline" className="border-sky-500 text-sky-500">{t("comingSoon")}</Badge>
    )
}