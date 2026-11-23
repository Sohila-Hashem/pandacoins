import { z } from 'zod';

export enum ExpensesWorkerType {
    EXPORT_EXPENSES = 'EXPORT_EXPENSES',
    IMPORT_EXPENSES = 'IMPORT_EXPENSES',
}

export enum ImportMode {
    MERGE = 'merge',
    OVERWRITE = 'overwrite',
}

export const workerMessageSchema = z.discriminatedUnion('type', [
    z.object({
        type: z.literal(ExpensesWorkerType.EXPORT_EXPENSES),
        payload: z.object({
            rawJson: z.string().nullable(),
            filters: z.object({
                month: z.string().optional(),
                category: z.string().optional(),
            }).optional(),
        }),
    }),
    z.object({
        type: z.literal(ExpensesWorkerType.IMPORT_EXPENSES),
        payload: z.object({
            csvText: z.string(),
            existingRawJson: z.string().nullable(),
            mode: z.enum(ImportMode),
            addMissingCategories: z.boolean(),
        }),
    }),
]);

export type WorkerMessage = z.infer<typeof workerMessageSchema>;
export type ExportPayload = Extract<WorkerMessage, { type: ExpensesWorkerType.EXPORT_EXPENSES }>['payload'];
export type ImportPayload = Extract<WorkerMessage, { type: ExpensesWorkerType.IMPORT_EXPENSES }>['payload'];
