import { useEffect } from "react";
import {
	useRouterState,
	type ErrorComponentProps,
} from "@tanstack/react-router";
import { isLocale } from "@/i18n/locales";
import { getTextDirection } from "@/i18n/utils/direction";
import { Button } from "@/components/ui/button";

const messages = {
	en: {
		title: "Unable to load this page",
		description: "Please check your connection and try again.",
		retry: "Try again",
	},
	ar: {
		title: "تعذر تحميل هذه الصفحة",
		description: "تحقق من اتصالك وحاول مرة أخرى.",
		retry: "حاول مرة أخرى",
	},
} as const;

export function LocalizationError({ error }: Readonly<ErrorComponentProps>) {
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});
	const prefix = pathname.split("/")[1];
	const locale = isLocale(prefix) ? prefix : "en";
	const message = messages[locale];

	useEffect(() => {
		console.error("Failed to render localized page", error);
	}, [error]);

	return (
		<main
			lang={locale}
			dir={getTextDirection(locale)}
			role="alert"
			className="min-h-screen flex flex-col items-center justify-center gap-4 p-8 text-center"
		>
			<h1 className="text-xl font-semibold">{message.title}</h1>
			<p>{message.description}</p>
			<Button type="button" onClick={() => window.location.reload()}>
				{message.retry}
			</Button>
		</main>
	);
}
