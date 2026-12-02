import { createFileRoute } from "@tanstack/react-router";
import { LocalizationError } from "@/components/localization-error";
import { NotFound } from "@/components/not-found";

export const Route = createFileRoute("/$locale/$")({
	errorComponent: LocalizationError,
	component: NotFound,
});
