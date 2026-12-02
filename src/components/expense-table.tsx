import { useState, useMemo } from "react";
import {
	BanknoteArrowDown,
	Pencil,
	Trash2,
	Inbox,
	ChevronLeft,
	ChevronRight,
} from "lucide-react";
import { motion } from "motion/react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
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
import { type Currency } from "@/lib/constants";
import { getAvailableMonths, type Expense } from "@/domain/expense";
import { formatCurrency } from "@/i18n/utils/formatters";
import { CategorySelect } from "@/components/category-select";
import { getIntlLocale } from "@/i18n/locales";
import { getTextDirection } from "@/i18n/utils/direction";
import { useTranslation } from "react-i18next";
import { useLocalization } from "@/i18n/use-localization";

interface ExpenseTableProps {
	expenses: Expense[];
	totalAmount: number;
	totalCount: number;
	pagedExpenses: Expense[];
	selectedMonth: string;
	selectedCategory: string;
	onMonthChange: (month: string) => void;
	onCategoryChange: (category: string) => void;
	onDeleteExpense: (id: string) => void;
	onEditExpense: (expense: Expense) => void;
	currency: Currency;
	customCategories?: string[];
	onNextPage: () => void;
	onPreviousPage: () => void;
	isFirstPage: boolean;
	isLastPage: boolean;
}

export function ExpenseTable({
	expenses,
	totalAmount,
	totalCount,
	pagedExpenses,
	selectedMonth,
	selectedCategory,
	onMonthChange,
	onCategoryChange,
	onDeleteExpense,
	onEditExpense,
	currency,
	customCategories = [],
	onNextPage,
	onPreviousPage,
	isFirstPage,
	isLastPage,
}: Readonly<ExpenseTableProps>) {
	const { t } = useTranslation(["expenses"]);
	const { formatDate, formatNumber, locale, translateCategory } =
		useLocalization();
	const [deleteId, setDeleteId] = useState<string | null>(null);

	const availableMonths = useMemo(() => {
		return getAvailableMonths(expenses);
	}, [expenses]);

	return (
		<motion.div
			className="h-full flex flex-col min-h-0"
			initial={{ opacity: 0, y: 50 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.5, type: "spring", delay: 0.1 }}
		>
			<div className="h-full flex flex-col min-h-0">
				<Card className="p-4 sm:p-6 flex-1 flex flex-col min-h-0">
					<div className="space-y-4 flex flex-col flex-1 min-h-0">
						<div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
							<div className="flex items-center gap-2">
								<motion.div
									animate={{ y: [0, -3, 0] }}
									transition={{
										duration: 2,
										repeat: Infinity,
										ease: "easeInOut",
									}}
								>
									<BanknoteArrowDown className="size-5 text-primary" />
								</motion.div>
								<h3 className="text-lg font-semibold tracking-tight">
									{t("expenses:expenses")}
								</h3>
							</div>
							<div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
								<div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
									<span className="text-sm text-muted-foreground whitespace-nowrap">
										{t("expenses:month")}
									</span>
									<Select value={selectedMonth} onValueChange={onMonthChange}>
										<SelectTrigger className="w-full sm:w-35">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="all">{t("expenses:all")}</SelectItem>
											{availableMonths?.map((month) => (
												<SelectItem key={month} value={month}>
													{formatDate(new Date(month + "-01"), {
														month: "short",
														year: "numeric",
													})}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
									<span className="text-sm text-muted-foreground whitespace-nowrap">
										{t("expenses:category")}
									</span>
									<CategorySelect
										value={selectedCategory}
										onValueChange={onCategoryChange}
										customCategories={customCategories}
										showAllOption
										triggerClassName="w-full sm:w-[160px]"
									/>
								</div>
							</div>
						</div>

						{totalCount === 0 ? (
							<motion.div
								className="flex-1 flex flex-col items-center justify-center text-muted-foreground py-12"
								initial={{ opacity: 0, scale: 0.9 }}
								animate={{ opacity: 1, scale: 1 }}
								transition={{ duration: 0.5 }}
							>
								<div className="p-4 bg-muted/20 rounded-full mb-4">
									<Inbox className="size-10 text-muted-foreground/40" />
								</div>
								<p className="text-center font-medium">
									{t("expenses:noExpensesFound")}
								</p>
								<p className="text-center text-sm max-w-50 mt-1">
									{t("expenses:addFirstExpense")}
								</p>
							</motion.div>
						) : (
							<div className="flex-1 flex flex-col min-h-0">
								<div className="flex-1 rounded-lg border overflow-hidden">
									<ScrollArea className="h-full">
										<ScrollBar orientation="horizontal" />
										<Table dir={getTextDirection(locale)}>
											<TableHeader>
												<TableRow className="bg-muted/50 hover:bg-muted/50">
													<TableHead className="sticky top-0 bg-muted/50 z-10 backdrop-blur-sm">
														{t("expenses:date")}
													</TableHead>
													<TableHead className="sticky top-0 bg-muted/50 z-10 backdrop-blur-sm">
														{t("expenses:description")}
													</TableHead>
													<TableHead className="sticky top-0 bg-muted/50 z-10 backdrop-blur-sm">
														{t("expenses:categoryHeader")}
													</TableHead>
													<TableHead className="sticky top-0 bg-muted/50 z-10 backdrop-blur-sm text-end">
														{t("expenses:amount")}
													</TableHead>
													<TableHead className="sticky top-0 bg-muted/50 z-10 backdrop-blur-sm text-end">
														{t("expenses:actions")}
													</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{pagedExpenses.map((expense, _index) => (
													<TableRow
														key={expense.id}
														className="hover:bg-transparent"
													>
														<TableCell className="whitespace-nowrap">
															{formatDate(new Date(expense.date), {
																month: "short",
																day: "2-digit",
																year: "numeric",
															})}
														</TableCell>
														<TableCell className="max-w-50 truncate">
															<bdi dir="auto">{expense.description}</bdi>
														</TableCell>
														<TableCell>
															<span className="inline-flex items-center rounded-full bg-primary/10 text-primary px-2.5 py-0.5 text-xs font-medium">
																<bdi dir="auto">
																	{translateCategory(expense.category)}
																</bdi>
															</span>
														</TableCell>
														<TableCell className="text-end font-medium">
															{formatCurrency(
																expense.amount,
																currency.code,
																getIntlLocale(locale),
															)}
														</TableCell>
														<TableCell className="text-end">
															<div className="flex justify-end gap-1">
																<Button
																	size="icon"
																	variant="ghost"
																	className="h-8 w-8 hover:bg-transparent hover:text-inherit dark:hover:bg-transparent"
																	onClick={() => onEditExpense(expense)}
																	aria-label={t("expenses:editExpense")}
																>
																	<Pencil className="h-4 w-4" />
																</Button>
																<Button
																	size="icon"
																	variant="ghost"
																	className="h-8 w-8 text-destructive hover:text-destructive hover:bg-transparent dark:hover:bg-transparent"
																	onClick={() => setDeleteId(expense.id)}
																	aria-label={t("expenses:deleteExpense")}
																>
																	<Trash2 className="h-4 w-4" />
																</Button>
															</div>
														</TableCell>
													</TableRow>
												))}
											</TableBody>
										</Table>
									</ScrollArea>
								</div>

								<motion.div
									className="flex flex-col gap-2 pt-4 mt-2 border-t"
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									transition={{ delay: 0.3 }}
								>
									<div className="flex justify-between items-center">
										<span className="text-sm text-muted-foreground font-medium">
											{t("expenses:transactionCount", {
												count: totalCount,
												formattedCount: formatNumber(totalCount),
											})}
										</span>
										<div className="text-xl">
											<span className="text-muted-foreground me-2 text-sm">
												{t("expenses:total")}
											</span>
											<span className="font-bold text-primary">
												{formatCurrency(
													totalAmount,
													currency.code,
													getIntlLocale(locale),
												)}
											</span>
										</div>
									</div>
									<div className="flex justify-center items-center gap-4">
										<Button
											variant="outline"
											size="sm"
											className="hover:bg-background hover:text-foreground"
											onClick={onPreviousPage}
											disabled={isFirstPage}
											aria-label={t("expenses:previousPage")}
										>
											{getTextDirection(locale) === "rtl" ? (
												<ChevronRight className="h-4 w-4 me-1" />
											) : (
												<ChevronLeft className="h-4 w-4 me-1" />
											)}
											{t("expenses:previous")}
										</Button>
										<Button
											variant="outline"
											size="sm"
											className="hover:bg-background hover:text-foreground"
											onClick={onNextPage}
											disabled={isLastPage}
											aria-label={t("expenses:nextPage")}
										>
											{t("expenses:next")}
											{getTextDirection(locale) === "rtl" ? (
												<ChevronLeft className="h-4 w-4 ms-1" />
											) : (
												<ChevronRight className="h-4 w-4 ms-1" />
											)}
										</Button>
									</div>
								</motion.div>
							</div>
						)}
					</div>

					<AlertDialog
						open={deleteId !== null}
						onOpenChange={() => setDeleteId(null)}
					>
						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>
									{t("expenses:deleteExpense")}
								</AlertDialogTitle>
								<AlertDialogDescription>
									{t("expenses:confirmDeleteExpense")}
								</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AlertDialogCancel>{t("expenses:cancel")}</AlertDialogCancel>
								<AlertDialogAction
									onClick={() => {
										if (deleteId) {
											onDeleteExpense(deleteId);
											setDeleteId(null);
										}
									}}
								>
									{t("expenses:delete")}
								</AlertDialogAction>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
				</Card>
			</div>
		</motion.div>
	);
}
