import { createFileRoute, redirect } from "@tanstack/react-router";
import { getLastUsedLocale } from "@/i18n";

export const Route = createFileRoute("/")({
    beforeLoad: () => {
        const searchAndHash = typeof window === "undefined"
            ? ""
            : `${window.location.search}${window.location.hash}`;
        throw redirect({ href: `/${getLastUsedLocale()}${searchAndHash}` });
    },
});
