import { useEffect } from "react";
import {
	Link,
	useParams,
	useRouter,
	useRouterState,
} from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { getLastUsedLocale, isLocale } from "@/i18n/locales";
import { Button } from "@/components/ui/button";

export function NotFound() {
	const { locale } = useParams({ from: "/$locale" });
	const { t } = useTranslation("sharedUi");

	return (
		<main className="min-h-screen flex flex-col items-center justify-center gap-4 p-8 text-center">
			<div className="relative select-none text-8xl font-black tracking-tight">
				4<span className="inline-block animate-bounce">💸</span>4
			</div>
			<h1 className="text-2xl font-semibold">{t("notFoundTitle")}</h1>
			<p className="text-muted-foreground max-w-sm">
				{t("notFoundDescription")}
			</p>
			<Button asChild>
				<Link to="/$locale" params={{ locale }}>
					{t("notFoundHome")}
				</Link>
			</Button>
		</main>
	);
}

// Unprefixed URLs (e.g. /foo) are sent under a locale so the localized 404 renders inside the locale layout.
export function RedirectToLocale() {
	const router = useRouter();
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});

	useEffect(() => {
		if (isLocale(pathname.split("/")[1])) return;
		const suffix = pathname === "/" ? "" : pathname;
		router.history.replace(
			`/${getLastUsedLocale()}${suffix}${window.location.search}${window.location.hash}`,
		);
	}, [pathname, router]);

	return null;
}
