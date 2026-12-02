import {
	createFileRoute,
	notFound,
	Outlet,
	useRouterState,
} from "@tanstack/react-router";
import { useLayoutEffect, useState } from "react";
import { Toaster } from "sonner";
import { CustomizationToggle } from "@/components/customization-toggle";
import { LocalizationError } from "@/components/localization-error";
import i18n, { loadTranslations } from "@/i18n";
import {
	isLocale,
	setLastUsedLocale,
	SUPPORTED_LOCALES,
	type Locale,
} from "@/i18n/locales";
import { getTextDirection } from "@/i18n/utils/direction";

export const Route = createFileRoute("/$locale")({
	params: {
		parse: ({ locale }) => {
			if (!isLocale(locale)) throw notFound();
			return { locale };
		},
		stringify: ({ locale }) => ({ locale }),
	},
	beforeLoad: async ({ params }) => {
		await loadTranslations(params.locale, ["metadata", "settings", "sharedUi"]);
		return { locale: params.locale };
	},
	component: LocaleLayout,
	errorComponent: LocalizationError,
});

function LocaleLayout() {
	const { locale } = Route.useRouteContext();
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});
	const isHome = useRouterState({
		select: (state) =>
			state.matches.some(
				(match) => match.routeId === "/$locale/" && match.status === "success",
			),
	});
	const isNotFound = useRouterState({
		select: (state) =>
			state.matches.some(
				(match) => match.routeId === "/$locale/$" && match.status === "success",
			),
	});
	const direction = getTextDirection(locale);
	const [readyLocale, setReadyLocale] = useState<Locale | null>(null);
	const [error, setError] = useState<Error | null>(null);

	useLayoutEffect(() => {
		let active = true;
		void i18n.changeLanguage(locale, (failure) => {
			if (!active) return;
			if (failure) {
				setError(
					new Error(`Unable to switch language to ${locale}`, {
						cause: failure,
					}),
				);
				return;
			}
			if (i18n.language !== locale) {
				setError(new Error(`Unable to activate language ${locale}`));
				return;
			}
			setLastUsedLocale(locale);
			setReadyLocale(locale);
		});
		return () => {
			active = false;
		};
	}, [locale]);

	useLayoutEffect(() => {
		if (readyLocale !== locale) return;
		document.documentElement.lang = locale;
		document.documentElement.dir = direction;
		const prefix = isNotFound ? "notFoundDocument" : "document";
		document.title = i18n.t(`metadata:${prefix}Title`);
		const description = document.querySelector<HTMLMetaElement>(
			'meta[name="description"]',
		);
		if (description)
			description.content = i18n.t(`metadata:${prefix}Description`);
		document
			.querySelectorAll("link[data-i18n-seo]")
			.forEach((link) => link.remove());
		const links =
			isHome && (pathname === `/${locale}` || pathname === `/${locale}/`)
				? [
						{
							rel: "canonical",
							href: `https://pandacoins.vercel.app/${locale}`,
						},
						...SUPPORTED_LOCALES.map((language) => ({
							rel: "alternate",
							hreflang: language,
							href: `https://pandacoins.vercel.app/${language}`,
						})),
					]
				: [];
		for (const item of links) {
			const link = document.createElement("link");
			link.rel = item.rel;
			link.href = item.href;
			if ("hreflang" in item) link.hreflang = item.hreflang;
			link.dataset.i18nSeo = "";
			document.head.appendChild(link);
		}
		return () =>
			document
				.querySelectorAll("link[data-i18n-seo]")
				.forEach((link) => link.remove());
	}, [locale, direction, pathname, readyLocale, isHome, isNotFound]);

	if (error) throw error;

	return (
		<div style={{ display: readyLocale === locale ? "contents" : "none" }}>
			<Outlet />
			<Toaster
				richColors
				position={direction === "rtl" ? "top-left" : "top-right"}
			/>
			<div className="fixed bottom-6 inset-e-6 z-50">
				<CustomizationToggle />
			</div>
		</div>
	);
}
