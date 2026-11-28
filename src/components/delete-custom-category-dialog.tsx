import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Trash2 } from "lucide-react";
import { useI18n } from "@/i18n";

export type DeleteCustomCategoryDialogProps = {
    readonly open: boolean;
    readonly onOpenChange: (open: boolean) => void;
    readonly categoryName: string;
    readonly onConfirm: () => void;
};

export function DeleteCustomCategoryDialog({
    open,
    onOpenChange,
    categoryName,
    onConfirm,
}: DeleteCustomCategoryDialogProps) {
    const { t } = useI18n();

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="sm:max-w-sm">
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2 text-base">
                        <Trash2 className="size-4 text-destructive" />
                        {t("deleteCategoryTitle")}
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-sm text-start">
                        {t("confirmDeleteCategory", { name: categoryName })}
                        <br />
                        <br />
                        {t("deleteCategoryWarning")}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                    <AlertDialogAction
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        onClick={onConfirm}
                    >
                        {t("delete")}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
