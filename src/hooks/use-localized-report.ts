import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { loadTranslations } from "@/i18n";
import type { Locale } from "@/i18n/locales";

export function useLocalizedReport(locale: Locale) {
	const { t } = useTranslation(["reports"]);
	const [result, setResult] = useState("");
	const [isGenerating, setIsGenerating] = useState(false);
	const generation = useRef(0);
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	useEffect(() => {
		setResult("");
		setIsGenerating(false);
		return () => {
			generation.current++;
			clearTimeout(timer.current);
		};
	}, [locale]);

	const generate = async (createReport: () => string) => {
		const request = ++generation.current;
		setResult("");
		setIsGenerating(true);
		try {
			await loadTranslations(locale, ["reportText"]);
			if (request !== generation.current) return;
			timer.current = setTimeout(() => {
				try {
					setResult(createReport());
				} catch (error) {
					console.error("Failed to generate report", error);
					toast.error(t("reports:generationFailed"));
				} finally {
					setIsGenerating(false);
				}
			}, 1500);
		} catch (error) {
			if (request !== generation.current) return;
			console.error("Failed to load report translations", error);
			toast.error(t("reports:generationFailed"));
			setIsGenerating(false);
		}
	};

	return { result, isGenerating, generate };
}
