import type customCategories from "../resources/en/customCategories.json";
import type dataTransfer from "../resources/en/dataTransfer.json";
import type expenses from "../resources/en/expenses.json";
import type landing from "../resources/en/landing.json";
import type metadata from "../resources/en/metadata.json";
import type presetCategories from "../resources/en/presetCategories.json";
import type reports from "../resources/en/reports.json";
import type reportText from "../resources/en/reportText.json";
import type settings from "../resources/en/settings.json";
import type sharedUi from "../resources/en/sharedUi.json";
import type validationAndNotifications from "../resources/en/validationAndNotifications.json";

export interface TranslationResources {
	customCategories: typeof customCategories;
	dataTransfer: typeof dataTransfer;
	expenses: typeof expenses;
	landing: typeof landing;
	metadata: typeof metadata;
	presetCategories: typeof presetCategories;
	reports: typeof reports;
	reportText: typeof reportText;
	settings: typeof settings;
	sharedUi: typeof sharedUi;
	validationAndNotifications: typeof validationAndNotifications;
}

declare module "i18next" {
	interface CustomTypeOptions {
		defaultNS: "sharedUi";
		resources: TranslationResources;
	}
}
