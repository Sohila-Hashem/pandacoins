import { createContext, useContext, useState, useEffect, useCallback, type ReactNode, useMemo } from "react";
import { toast } from "sonner";
import { useI18n } from "@/i18n";
import {
    getCustomCategories,
    addCustomCategory,
    deleteCustomCategory,
    updateCustomCategory
} from "@/api/custom-categories";

interface CustomCategoriesContextType {
    readonly customCategories: string[];
    readonly isInitialized: boolean;
    readonly add: (category: string) => void;
    readonly remove: (category: string) => void;
    readonly update: (oldName: string, newName: string) => void;
    readonly refresh: () => void;
}

const CustomCategoriesContext = createContext<CustomCategoriesContextType | undefined>(undefined);

export function CustomCategoriesProvider({ children }: { readonly children: ReactNode }) {
    const { t, localizeError } = useI18n();
    const [customCategories, setCustomCategories] = useState<string[]>([]);
    const [isInitialized, setIsInitialized] = useState(false);

    useEffect(() => {
        const result = getCustomCategories();
        if (result.success && result.data) {
            setCustomCategories(result.data);
        } else if (result.error) {
            toast.error(localizeError(result.error, "failedLoadCategories"));
        }
        setIsInitialized(true);
    }, [t]);

    const add = useCallback((category: string) => {
        const trimmed = category.trim();
        if (!trimmed) return;

        const result = addCustomCategory(trimmed);
        if (result.error) {
            toast.error(localizeError(result.error, "failedAddCategory"));
            return;
        }

        setCustomCategories((prev) => [...prev, trimmed]);
        toast.success(t("categoryAdded"));
    }, [t]);

    const remove = useCallback((category: string) => {
        const result = deleteCustomCategory(category);
        if (result.error) {
            toast.error(localizeError(result.error, "failedDeleteCategory"));
            return;
        }
        setCustomCategories((prev) => prev.filter((c) => c !== category));
        toast.success(t("categoryDeleted"));
    }, [t]);

    const update = useCallback((oldName: string, newName: string) => {
        const result = updateCustomCategory(oldName, newName);
        if (result.error) {
            toast.error(localizeError(result.error, "failedUpdateCategory"));
            return;
        }
        setCustomCategories((prev) => prev.map((c) => (c === oldName ? newName : c)));
        toast.success(t("categoryUpdated"));
    }, [t]);

    const refresh = useCallback(() => {
        const result = getCustomCategories();
        if (result.success && result.data) {
            setCustomCategories(result.data);
        } else if (result.error) {
            toast.error(localizeError(result.error, "failedLoadCategories"));
        }
    }, [t]);

    const providerData = useMemo(() => ({
        customCategories,
        isInitialized,
        add,
        remove,
        update,
        refresh
    }), [customCategories, isInitialized, add, remove, update, refresh]);

    return (
        <CustomCategoriesContext.Provider value={providerData}>
            {children}
        </CustomCategoriesContext.Provider>
    );
}

export function useCustomCategories() {
    const context = useContext(CustomCategoriesContext);
    if (context === undefined) {
        throw new Error("useCustomCategories must be used within a CustomCategoriesProvider");
    }
    return context;
}
