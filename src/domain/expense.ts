import { format, parseISO } from "date-fns";
import { expenseSchema } from "@/schemas/expense-schema";
import { v7 as uuid7 } from "uuid";

export const CATEGORY_GROUPS = [
	{
		label: "groupFoodDining",
		categories: [
			"Food",
			"Drinks",
			"Groceries",
			"Restaurants",
			"Cafes",
			"Fast Food",
			"Takeout",
			"Food Delivery",
			"Bakery",
			"Snacks",
			"Desserts",
			"Meal Kits",
			"Catering",
			"Specialty Foods",
		],
	},
	{
		label: "groupHousing",
		categories: [
			"Utilities",
			"Bills",
			"Rent",
			"Mortgage",
			"Home Maintenance",
			"Home Repairs",
			"Furniture",
			"Home Decor",
			"Appliances",
			"Cleaning Supplies",
			"Household Supplies",
			"Electricity",
			"Water",
			"Gas",
			"Internet",
			"Phone",
			"Security",
			"Property Fees",
			"Moving",
			"Storage",
		],
	},
	{
		label: "groupTransportation",
		categories: [
			"Transport",
			"Fuel",
			"Public Transit",
			"Taxi and Rideshare",
			"Vehicle Maintenance",
			"Car Insurance",
			"Parking",
			"Tolls",
			"Vehicle Registration",
			"Car Wash",
			"Vehicle Purchase",
			"Bicycle",
			"Scooter",
			"Motorcycle",
			"Auto Parts",
			"Roadside Assistance",
		],
	},
	{
		label: "groupHealthWellness",
		categories: [
			"Health",
			"Medical",
			"Supplements",
			"Pharmacy",
			"Dental",
			"Vision",
			"Therapy",
			"Health Insurance",
			"Fitness",
			"Gym Membership",
			"Sports Equipment",
			"Wellness",
			"Vitamins",
			"Medical Devices",
			"First Aid",
			"Mental Health",
			"Hospital",
		],
	},
	{
		label: "groupPersonalShopping",
		categories: [
			"Wearables",
			"Clothing",
			"Shoes",
			"Accessories",
			"Self Care",
			"Cosmetics",
			"Skincare",
			"Haircare",
			"Personal Care",
			"Laundry",
			"Dry Cleaning",
			"Jewelry",
			"Electronics",
			"Computers",
			"Phone Accessories",
			"Bags",
		],
	},
	{
		label: "groupFamilyEducationPets",
		categories: [
			"Education",
			"Tuition",
			"School Supplies",
			"Childcare",
			"Baby Supplies",
			"Courses",
			"Tutoring",
			"Kids Activities",
			"Toys",
			"Family Support",
			"Elder Care",
			"Pet Care",
			"Pet Food",
			"Veterinary",
			"Pet Supplies",
		],
	},
	{
		label: "groupEntertainment",
		categories: [
			"Entertainment",
			"Subscriptions",
			"Streaming",
			"Movies and Theater",
			"Concerts",
			"Events",
			"Gaming",
			"Video Games",
			"Music",
			"Hobbies",
			"Books and Media",
			"Sports",
			"Recreation",
			"Photography",
			"Outdoor Activities",
			"Amusement Parks",
		],
	},
	{
		label: "groupTravel",
		categories: [
			"Travel",
			"Flights",
			"Hotels",
			"Accommodation",
			"Vacation",
			"Tours",
			"Travel Insurance",
			"Luggage",
			"Visa Fees",
			"Car Rental",
			"Camping",
			"Cruises",
		],
	},
	{
		label: "groupFinance",
		categories: [
			"Installments",
			"Debt Payment",
			"Bank Fees",
			"Fees",
			"Investments",
			"Savings",
			"Loans",
			"Taxes",
			"Insurance",
			"Transfers",
			"Withdrawals",
			"Credit Card Payments",
			"Currency Exchange",
			"Retirement Contributions",
			"Accounting Services",
			"Financial Advice",
			"Interest",
			"Fines and Penalties",
			"Licenses and Permits",
		],
	},
	{
		label: "groupGiftsGiving",
		categories: [
			"Gifts",
			"Donations",
			"Charity",
			"Celebrations",
			"Wedding Expenses",
			"Religious Contributions",
			"Party Supplies",
			"Flowers",
		],
	},
	{
		label: "groupWorkBusiness",
		categories: [
			"Work Expenses",
			"Business Expenses",
			"Office Supplies",
			"Software",
			"Coworking",
			"Professional Services",
			"Marketing",
			"Shipping and Postage",
			"Business Travel",
			"Training",
			"Equipment",
			"Client Meals",
			"Business Utilities",
		],
	},
	{
		label: "groupServices",
		categories: [
			"Home Services",
			"Personal Services",
			"Legal Services",
			"Repair Services",
			"Cleaning Services",
			"Gardening",
			"Plumbing",
			"Locksmith",
			"Delivery Services",
			"Child Services",
			"Moving Services",
			"Storage Services",
			"Photography Services",
		],
	},
	{
		label: "groupOther",
		categories: [
			"Other",
			"Emergency Expenses",
			"Uncategorized",
			"Miscellaneous",
			"One Time Expenses",
		],
	},
] as const;

export const CATEGORIES = CATEGORY_GROUPS.flatMap(({ categories }) =>
	categories.map((category) => ({ category })),
);

export const EXPENSE_EXPORT_FILE_PREFIX = "expenses";
export const EXPENSE_EXPORT_DATE_FORMAT = "yyyy-MM-dd";

export const CATEGORIES_SORTED = [...CATEGORIES].sort((a, b) =>
	a.category.localeCompare(b.category),
);

export type PresetCategory = (typeof CATEGORIES)[number]["category"];

export interface Expense {
	id: string;
	amount: number;
	date: string;
	category: string;
	description: string;
}

export const getTotalAmount = (expenses: Expense[]) => {
	return expenses.reduce((sum, expense) => sum + expense.amount, 0);
};

export const getAvailableMonths = (expenses: Expense[]) => {
	const months = new Set<string>();
	expenses.forEach((expense) => {
		months.add(format(new Date(expense.date), "yyyy-MM"));
	});
	return Array.from(months).sort((a, b) => b.localeCompare(a));
};

/**
 * Maps a raw expense object to an Expense object.
 * @param raw - The raw expense object.
 * @returns The mapped Expense object.
 */
export const mapToExpense = (raw: any): Partial<Expense> => {
	return {
		id: raw.id || uuid7(),
		amount:
			typeof raw.amount === "string"
				? Number.parseFloat(raw.amount)
				: raw.amount,
		date: raw.date, // Keep as string for now, we'll convert for validation
		category: raw.category,
		description: raw.description,
	};
};

/**
 * Validates imported expenses.
 * @param data - The raw data to validate.
 * @returns An object containing the valid expenses and any errors.
 */
export const validateImportedExpenses = (
	data: any[],
): { valid: Expense[]; errors: string[] } => {
	const valid: Expense[] = [];
	const errors: string[] = [];

	data.forEach((item, index) => {
		try {
			const mapped = mapToExpense(item);

			// Transform date string to Date object for Zod validation
			const rawDate = item.date;
			let dateForValidation: Date | undefined;
			if (rawDate) {
				if (typeof rawDate === "string") {
					try {
						dateForValidation = parseISO(rawDate);
					} catch (e) {
						console.error("parseISO failed for:", rawDate, e);
					}
				} else if (rawDate instanceof Date) {
					dateForValidation = rawDate;
				}
			}

			const forValidation = {
				...mapped,
				date: dateForValidation,
			};

			const result = expenseSchema.safeParse(forValidation);

			if (result.success) {
				valid.push({
					id: mapped.id!,
					amount: result.data.amount,
					date: result.data.date.toISOString(),
					category: result.data.category,
					description: result.data.description,
				});
			} else {
				const errorMessages = result.error.issues
					.map((e) => `${e.path.join(".")}: ${e.message}`)
					.join(", ");
				errors.push(`Row ${index + 2}: ${errorMessages}`);
			}
		} catch (err) {
			console.error(err);
			errors.push(`Row ${index + 2}: Unexpected error parsing row.`);
		}
	});

	return { valid, errors };
};

/**
 * Merges new expenses with existing ones.
 * If an ID already exists, the new one overwrites the old one.
 */
export const mergeExpenses = (
	current: Expense[],
	imported: Expense[],
): Expense[] => {
	const expenseMap = new Map<string, Expense>();

	current.forEach((e) => expenseMap.set(e.id, e));
	imported.forEach((e) => expenseMap.set(e.id, e));

	return Array.from(expenseMap.values());
};

/**
 * Downloads the expenses export CSV content as a file.
 * @param csvContent - The CSV content to download.
 * @param fileName - The name of the file to download. Defaults to 'expenses-{today}.csv'.
 */
export const downloadExpensesExportFile = (
	csvContent: string,
	fileName?: string,
) => {
	const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
	const url = URL.createObjectURL(blob);

	const fallbackFileName = `${EXPENSE_EXPORT_FILE_PREFIX}-${format(new Date(), EXPENSE_EXPORT_DATE_FORMAT)}.csv`;
	const link = document.createElement("a");
	link.setAttribute("href", url);
	link.setAttribute("download", fileName || fallbackFileName);

	document.body.appendChild(link);
	link.click();
	link.remove();

	// Delay revocation to ensure the browser has started the download
	setTimeout(() => {
		URL.revokeObjectURL(url);
	}, 300);
};

export const isPresetExpenseCategory = (
	category: string,
): category is PresetCategory => {
	return CATEGORIES_SORTED.some((c) => c.category === category);
};
