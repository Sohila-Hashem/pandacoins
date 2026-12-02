import * as React from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Download, Upload, Loader2 } from "lucide-react";
import {
	exportExpenses,
	importExpenses,
	type ImportOptions,
	type ExpensesFilters,
} from "@/api/expenses";
import { ImportOptionsDialog } from "./import-options-dialog";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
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
import { useTranslation } from "react-i18next";
import { useLocalization } from "@/i18n/use-localization";

interface ExpenseDataActionsProps {
	readonly onImportSuccess?: () => void;
	readonly totalExpensesCount: number;
	readonly filters?: ExpensesFilters;
	readonly fileName?: string;
}

export function ExpenseDataActions({
	onImportSuccess,
	totalExpensesCount,
	filters,
	fileName,
}: ExpenseDataActionsProps) {
	const { t } = useTranslation([
		"dataTransfer",
		"expenses",
		"validationAndNotifications",
	]);
	const { formatNumber, localizeError } = useLocalization();
	const [isExporting, setIsExporting] = React.useState(false);
	const [isImporting, setIsImporting] = React.useState(false);
	const [showOptions, setShowOptions] = React.useState(false);
	const [showExportConfirm, setShowExportConfirm] = React.useState(false);
	const [pendingFile, setPendingFile] = React.useState<File | null>(null);
	const fileInputRef = React.useRef<HTMLInputElement>(null);

	const handleExportConfirm = () => {
		setShowExportConfirm(false);
		setIsExporting(true);

		toast.promise(exportExpenses(filters, fileName), {
			loading: t("dataTransfer:preparingExport"),
			success: (data) => {
				if (data.error) throw new Error(data.error);
				return t("dataTransfer:exportSuccess");
			},
			error: (err) =>
				localizeError(
					err.message,
					"validationAndNotifications:failedExportExpenses",
				),
			finally: () => setIsExporting(false),
		});
	};

	const handleExportClick = (e: React.MouseEvent) => {
		e.preventDefault();
		if (totalExpensesCount === 0) {
			toast.error(t("dataTransfer:noExpensesToExport"));
			return;
		}
		setShowExportConfirm(true);
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			setPendingFile(file);
			setShowOptions(true);
		}
		// Reset input so the same file can be selected again
		if (fileInputRef.current) fileInputRef.current.value = "";
	};

	const handleConfirmImport = async (options: ImportOptions) => {
		if (!pendingFile) return;

		setIsImporting(true);
		const loadingToast = toast.loading(
			t("dataTransfer:importingFile", { name: pendingFile.name }),
		);

		try {
			const result = await importExpenses(pendingFile, options);

			if (result.success) {
				const skippedRowsMsg =
					result.skippedCount > 0
						? t("dataTransfer:skippedRows", {
								count: result.skippedCount,
								formattedCount: formatNumber(result.skippedCount),
							})
						: "";
				const successMessageDescription = t("dataTransfer:importSummary", {
					count: result.count,
					formattedCount: formatNumber(result.count),
					skipped: skippedRowsMsg,
				});
				toast.success(t("dataTransfer:importComplete"), {
					id: loadingToast,
					description: successMessageDescription,
				});
				onImportSuccess?.();
			} else {
				toast.error(localizeError(result.error, "dataTransfer:importFailed"), {
					id: loadingToast,
				});
			}
		} catch (error) {
			console.error(error);
			toast.error(t("dataTransfer:unexpectedImportError"), {
				id: loadingToast,
			});
		} finally {
			setIsImporting(false);
			setPendingFile(null);
		}
	};

	return (
		<TooltipProvider>
			<div className="flex items-center gap-2">
				<input
					type="file"
					ref={fileInputRef}
					onChange={handleFileChange}
					accept=".csv"
					className="hidden"
				/>

				<Tooltip>
					<TooltipTrigger asChild>
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={(e) => {
								e.preventDefault();
								fileInputRef.current?.click();
							}}
							disabled={isImporting}
							className="rounded-xl border-border px-4 py-2 h-10 hover:bg-background hover:text-foreground"
						>
							{isImporting ? (
								<Loader2 className="w-4 h-4 me-2 animate-spin text-primary" />
							) : (
								<Upload className="w-4 h-4 me-2 text-primary" />
							)}
							{t("dataTransfer:importCsv")}
						</Button>
					</TooltipTrigger>
					<TooltipContent side="top">
						<p>{t("dataTransfer:uploadCsv")}</p>
					</TooltipContent>
				</Tooltip>

				<Tooltip>
					<TooltipTrigger asChild>
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={handleExportClick}
							disabled={isExporting}
							className="rounded-xl border-border px-4 py-2 h-10 hover:bg-background hover:text-foreground"
						>
							{isExporting ? (
								<Loader2 className="w-4 h-4 me-2 animate-spin text-primary" />
							) : (
								<Download className="w-4 h-4 me-2 text-primary" />
							)}
							{t("dataTransfer:exportCsv")}
						</Button>
					</TooltipTrigger>
					<TooltipContent side="top">
						<p>{t("dataTransfer:downloadCsv")}</p>
					</TooltipContent>
				</Tooltip>

				<ImportOptionsDialog
					isOpen={showOptions}
					onClose={() => {
						setShowOptions(false);
						setPendingFile(null);
					}}
					onConfirm={handleConfirmImport}
					fileName={pendingFile?.name || ""}
				/>

				<AlertDialog
					open={showExportConfirm}
					onOpenChange={setShowExportConfirm}
				>
					<AlertDialogContent>
						<AlertDialogHeader>
							<AlertDialogTitle>
								{t("dataTransfer:confirmExport")}
							</AlertDialogTitle>
							<AlertDialogDescription asChild>
								<div className="space-y-3">
									<p>
										{t("dataTransfer:exportDescription", {
											count: totalExpensesCount,
											formattedCount: formatNumber(totalExpensesCount),
										})}
									</p>
								</div>
							</AlertDialogDescription>
						</AlertDialogHeader>
						<AlertDialogFooter>
							<AlertDialogCancel>{t("expenses:cancel")}</AlertDialogCancel>
							<AlertDialogAction onClick={handleExportConfirm}>
								{t("dataTransfer:exportNow")}
							</AlertDialogAction>
						</AlertDialogFooter>
					</AlertDialogContent>
				</AlertDialog>
			</div>
		</TooltipProvider>
	);
}
