import { describe, expect, it } from "vitest";
import { CATEGORY_GROUPS } from "@/domain/expense";
import { namespaces } from "../index";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "../locales";

const resources = import.meta.glob<{ default: Record<string, unknown> }>(
	"../resources/*/*.json",
	{ eager: true },
);
const pluralSuffix = /_(zero|one|two|few|many|other)$/;

function flatten(
	value: Record<string, unknown>,
	prefix = "",
): Record<string, string> {
	return Object.fromEntries(
		Object.entries(value).flatMap(([key, entry]) => {
			const path = prefix ? `${prefix}.${key}` : key;
			if (typeof entry === "string") return [[path, entry]];
			if (entry && typeof entry === "object" && !Array.isArray(entry)) {
				return Object.entries(flatten(entry as Record<string, unknown>, path));
			}
			throw new Error(`Invalid translation value: ${path}`);
		}),
	);
}

function placeholders(value: string): string[] {
	return [
		...new Set(
			[...value.matchAll(/{{\s*([^},\s]+)[^}]*}}/g)].map((match) => match[1]),
		),
	].sort();
}

describe("translation resources", () => {
	it("translates every preset category and category group in each locale", () => {
		for (const locale of SUPPORTED_LOCALES) {
			const file = resources[`../resources/${locale}/presetCategories.json`];
			expect(file, `missing ${locale}/presetCategories`).toBeDefined();
			const translated = flatten(file.default);

			for (const group of CATEGORY_GROUPS) {
				expect(
					translated[group.label],
					`${locale}/presetCategories:${group.label}`,
				).toBeDefined();
				for (const category of group.categories) {
					const key = `category${category.replaceAll(/[^a-zA-Z]/g, "")}`;
					expect(
						translated[key],
						`${locale}/presetCategories:${key}`,
					).toBeDefined();
				}
			}
		}
	});

	it("provides matching keys, plural categories, and interpolation values for every locale", () => {
		for (const namespace of namespaces) {
			const referenceFile =
				resources[`../resources/${DEFAULT_LOCALE}/${namespace}.json`];
			expect(
				referenceFile,
				`missing ${DEFAULT_LOCALE}/${namespace}`,
			).toBeDefined();
			const reference = flatten(referenceFile.default);
			const referenceKeys = new Set(
				Object.keys(reference).map((key) => key.replace(pluralSuffix, "")),
			);

			for (const locale of SUPPORTED_LOCALES) {
				const file = resources[`../resources/${locale}/${namespace}.json`];
				expect(file, `missing ${locale}/${namespace}`).toBeDefined();
				const translated = flatten(file.default);
				const translatedKeys = new Set(
					Object.keys(translated).map((key) => key.replace(pluralSuffix, "")),
				);
				expect(
					[...translatedKeys].sort(),
					`${locale}/${namespace} keys`,
				).toEqual([...referenceKeys].sort());

				for (const key of referenceKeys) {
					if (`${key}_other` in reference) {
						const categories = new Intl.PluralRules(locale).resolvedOptions()
							.pluralCategories;
						for (const category of categories) {
							expect(
								translated[`${key}_${category}`],
								`${locale}/${namespace}:${key}_${category}`,
							).toBeDefined();
						}
						for (const [variant, value] of Object.entries(translated).filter(
							([name]) => name.startsWith(`${key}_`),
						)) {
							const source = reference[variant] ?? reference[`${key}_other`];
							// Count can be omitted where a language spells out one or two.
							const required = placeholders(source).filter(
								(name) => name !== "formattedCount",
							);
							const actual = placeholders(value);
							expect(
								actual.filter((name) => name !== "formattedCount"),
								`${locale}/${namespace}:${variant}`,
							).toEqual(required);
							expect(
								actual.filter((name) => !placeholders(source).includes(name)),
								`${locale}/${namespace}:${variant}`,
							).toEqual([]);
						}
					} else {
						expect(
							placeholders(translated[key]),
							`${locale}/${namespace}:${key}`,
						).toEqual(placeholders(reference[key]));
					}
				}
			}
		}
	});
});
