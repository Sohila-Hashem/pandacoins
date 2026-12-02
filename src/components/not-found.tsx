import { Link, useRouterState } from "@tanstack/react-router";
import { isLocale } from "@/i18n/locales";
import { getTextDirection } from "@/i18n/utils/direction";
import { Button } from "@/components/ui/button";

const messages = {
	en: {
		title: "Where did this page go?",
		description: "Just like your money, it vanished. Let's get you back home.",
		home: "Back to homepage",
	},
	ar: {
		title: "أين ذهبت هذه الصفحة؟",
		description: "مثل أموالك تمامًا، اختفت. لنعدك إلى الصفحة الرئيسية.",
		home: "العودة إلى الرئيسية",
	},
} as const;

export function NotFound() {
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});
	const prefix = pathname.split("/")[1];
	const locale = isLocale(prefix) ? prefix : "en";
	const message = messages[locale];

	return (
		<main
			lang={locale}
			dir={getTextDirection(locale)}
			className="min-h-screen flex flex-col items-center justify-center gap-4 p-8 text-center"
		>
			<div className="relative select-none text-8xl font-black tracking-tight">
				4<span className="inline-block animate-bounce">💸</span>4
			</div>
			<h1 className="text-2xl font-semibold">{message.title}</h1>
			<p className="text-muted-foreground max-w-sm">{message.description}</p>
			<Button asChild>
				<Link to="/">{message.home}</Link>
			</Button>
		</main>
	);
}
