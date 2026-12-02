import {
	createContext,
	useContext,
	useState,
	useEffect,
	useCallback,
	type ReactNode,
	useMemo,
} from "react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useLocalization } from "@/i18n/use-localization";
import {
	getCustomCategories,
	addCustomCategory,
	deleteCustomCategory,
	updateCustomCategory,
} from "@/api/custom-categories";

interface CustomCategoriesContextType {
	readonly customCategories: string[];
	readonly isInitialized: boolean;
	readonly add: (category: string) => void;
	readonly remove: (category: string) => void;
	readonly update: (oldName: string, newName: string) => void;
	readonly refresh: () => void;
}

const CustomCategoriesContext = createContext<
	CustomCategoriesContextType | undefined
>(undefined);

export function CustomCategoriesProvider({
	children,
}: {
	readonly children: ReactNode;
}) {
	const { t } = useTranslation(["validationAndNotifications"]);
	const { localizeError } = useLocalization();
	const [customCategories, setCustomCategories] = useState<string[]>([]);
	const [isInitialized, setIsInitialized] = useState(false);

	useEffect(() => {
		const result = getCustomCategories();
		if (result.success && result.data) {
			setCustomCategories(result.data);
		} else if (result.error) {
			toast.error(
				localizeError(
					result.error,
					"validationAndNotifications:failedLoadCategories",
				),
			);
		}
		setIsInitialized(true);
	}, [t]);

	const add = useCallback(
		(category: string) => {
			const trimmed = category.trim();
			if (!trimmed) return;

			const result = addCustomCategory(trimmed);
			if (result.error) {
				toast.error(
					localizeError(
						result.error,
						"validationAndNotifications:failedAddCategory",
					),
				);
				return;
			}

			setCustomCategories((prev) => [...prev, trimmed]);
			toast.success(t("validationAndNotifications:categoryAdded"));
		},
		[t],
	);

	const remove = useCallback(
		(category: string) => {
			const result = deleteCustomCategory(category);
			if (result.error) {
				toast.error(
					localizeError(
						result.error,
						"validationAndNotifications:failedDeleteCategory",
					),
				);
				return;
			}
			setCustomCategories((prev) => prev.filter((c) => c !== category));
			toast.success(t("validationAndNotifications:categoryDeleted"));
		},
		[t],
	);

	const update = useCallback(
		(oldName: string, newName: string) => {
			const result = updateCustomCategory(oldName, newName);
			if (result.error) {
				toast.error(
					localizeError(
						result.error,
						"validationAndNotifications:failedUpdateCategory",
					),
				);
				return;
			}
			setCustomCategories((prev) =>
				prev.map((c) => (c === oldName ? newName : c)),
			);
			toast.success(t("validationAndNotifications:categoryUpdated"));
		},
		[t],
	);

	const refresh = useCallback(() => {
		const result = getCustomCategories();
		if (result.success && result.data) {
			setCustomCategories(result.data);
		} else if (result.error) {
			toast.error(
				localizeError(
					result.error,
					"validationAndNotifications:failedLoadCategories",
				),
			);
		}
	}, [t]);

	const providerData = useMemo(
		() => ({
			customCategories,
			isInitialized,
			add,
			remove,
			update,
			refresh,
		}),
		[customCategories, isInitialized, add, remove, update, refresh],
	);

	return (
		<CustomCategoriesContext.Provider value={providerData}>
			{children}
		</CustomCategoriesContext.Provider>
	);
}

export function useCustomCategories() {
	const context = useContext(CustomCategoriesContext);
	if (context === undefined) {
		throw new Error(
			"useCustomCategories must be used within a CustomCategoriesProvider",
		);
	}
	return context;
}
