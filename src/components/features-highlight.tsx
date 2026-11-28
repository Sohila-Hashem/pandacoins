import { motion, type Variants } from "motion/react";
import {
    ShieldCheck,
    Zap,
    SmartphoneNfc,
    FileText,
    Gift,
    Database,
    ArrowLeftRight,
    MousePointerClick,
    Settings2
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { BetaBadge } from "./shared/badges";
import { useI18n } from "@/i18n";
import type { ReactNode } from "react";
import type { MessageKey } from "@/i18n";

const featureIcons: {
    id: number;
    icon: ReactNode;
    title: MessageKey;
    description: MessageKey;
    badge?: ReactNode;
}[] = [
    {
        id: 1,
        icon: <Zap className="w-8 h-8 text-primary" />,
        title: "extremeSimplicity",
        description: "extremeSimplicityDescription"
    },
    {
        id: 2,
        icon: <MousePointerClick className="w-8 h-8 text-blue-500" />,
        title: "noAccountNeeded",
        description: "noAccountNeededDescription"
    },
    {
        id: 3,
        icon: <Gift className="w-8 h-8 text-orange-500" />,
        title: "completelyFree",
        description: "completelyFreeDescription"
    },
    {
        id: 4,
        icon: <ShieldCheck className="w-8 h-8 text-secondary" />,
        title: "privacyFirst",
        description: "privacyFirstDescription"
    },
    {
        id: 5,
        icon: <FileText className="w-8 h-8 text-accent" />,
        title: "straightToPoint",
        description: "straightToPointDescription"
    },
    {
        id: 6,
        icon: <Settings2 className="w-8 h-8 text-violet-500" />,
        title: "fullyCustomizable",
        description: "fullyCustomizableDescription"
    },
    {
        id: 7,
        icon: <SmartphoneNfc className="w-8 h-8 text-emerald-500" />,
        title: "offlineSupport",
        description: "offlineSupportDescription"
    },
    {
        id: 8,
        icon: <ArrowLeftRight className="w-8 h-8 text-rose-500" />,
        title: "trendComparison",
        description: "trendComparisonDescription"
    },
    {
        id: 9,
        icon: <Database className="w-8 h-8 text-indigo-500" />,
        title: "localSovereignty",
        description: "localSovereigntyDescription",
        badge: <BetaBadge />
    }
];

const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: {
            type: "spring",
            stiffness: 100
        }
    }
};

export function FeaturesHighlight() {
    const { t } = useI18n();
    const features = featureIcons.map((feature) => ({
        ...feature,
        title: t(feature.title),
        description: t(feature.description),
    }));

    return (
        <section className="py-24 relative overflow-hidden">
            <div className="container mx-auto px-5 md:px-12 relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <motion.h2
                        className="text-3xl md:text-5xl font-bold mb-4 tracking-tight"
                        initial={{ opacity: 0, y: -20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                    >
                        {t("masterMoneyWith")} <span className="text-primary italic">{t("simplicity")}</span>
                    </motion.h2>
                    <motion.p
                        className="text-lg text-muted-foreground"
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                    >
                        {t("featureIntro")}
                    </motion.p>
                </div>

                <motion.div
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                >
                    {features.map((feature) => (
                        <motion.div key={feature.id} variants={itemVariants} className="relative">
                            <Card className="h-full border-none bg-accent/5 backdrop-blur-sm hover:bg-accent/10 transition-colors group">
                                <CardContent className="p-8 space-y-4">
                                    <div className="p-3 bg-background rounded-2xl w-fit shadow-sm group-hover:scale-110 transition-transform">
                                        {feature.icon}
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                                    <p className="text-muted-foreground leading-relaxed">
                                        {feature.description}
                                    </p>
                                    <div className="absolute top-4 end-4">
                                        {feature?.badge}
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </motion.div>
            </div>

            {/* Subtle background flair */}
            <div className="absolute top-1/2 left-0 -translate-y-1/2 w-64 h-64 bg-primary/10 blur-3xl rounded-full" />
            <div className="absolute top-1/2 right-0 -translate-y-1/2 w-64 h-64 bg-accent/10 blur-3xl rounded-full" />
        </section>
    );
}
