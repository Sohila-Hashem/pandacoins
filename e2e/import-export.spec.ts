import { test, expect } from '@playwright/test';
import fs from 'node:fs';

test.describe.configure({ mode: 'serial' });

test.describe('Import/Export Expenses', () => {
    test.beforeEach(async ({ page }) => {
        page.on('console', msg => console.log(`BROWSER [${msg.type()}]: ${msg.text()}`));
        page.on('pageerror', err => console.log(`BROWSER ERROR: ${err.message}`));

        await page.goto('/');
        await page.waitForLoadState('networkidle');
        // Wait for a key element to be sure the app is ready
        await expect(page.getByRole('form', { name: /Add Expense/i })).toBeVisible();
    });

    test('should export expenses to a CSV file', async ({ page }) => {
        test.slow();
        const exportDesc = `Export Data ${Date.now()}`;

        // 1. Import some data first to have something to export
        const csvContent = 'id,amount,date,category,description\n' +
            `e2e-exp,500,2026-06-01T10:00:00.000Z,Entertainment,${exportDesc}`;

        const fileChooserPromise = page.waitForEvent('filechooser');
        await page.getByRole('button', { name: /Import CSV/i }).click();
        const fileChooser = await fileChooserPromise;
        await fileChooser.setFiles({ name: 'data-for-export.csv', mimeType: 'text/csv', buffer: Buffer.from(csvContent) });

        await expect(page.getByText('Import Expenses')).toBeVisible();
        await page.getByRole('button', { name: 'Start Import' }).click();
        await expect(page.getByText(/Import complete/i)).toBeVisible({ timeout: 20000 });

        // 2. Click Export
        await page.getByRole('button', { name: /Export CSV/i }).click();

        // 2b. Confirm Export in dialog
        await expect(page.getByText('Confirm Export')).toBeVisible();
        const downloadPromise = page.waitForEvent('download', { timeout: 60000 });
        await page.getByRole('button', { name: 'Export Now' }).click();
        const download = await downloadPromise;

        // 3. Verify download
        expect(download.suggestedFilename()).toMatch(/^expenses-\d{4}-\d{2}-\d{2}\.csv$/);

        const content = fs.readFileSync(await download.path(), 'utf8');
        expect(content).toContain(exportDesc);
        expect(content).toContain('500');
    });

    test('should import expenses from a CSV file', async ({ page }) => {
        test.slow();
        const uniqueImportDesc = `Imported Pizza ${Date.now()}`;

        // 1. Create a sample CSV
        const csvContent = 'id,amount,date,category,description\n' +
            `e2e-1,75.50,2026-05-01T10:00:00.000Z,Transport,Imported Taxi\n` +
            `e2e-2,120.00,2026-05-02T10:00:00.000Z,Food,${uniqueImportDesc}`;

        // 2. Upload the file
        const fileChooserPromise = page.waitForEvent('filechooser');
        await page.getByRole('button', { name: /Import CSV/i }).click();
        const fileChooser = await fileChooserPromise;
        await fileChooser.setFiles({ name: 'test-import.csv', mimeType: 'text/csv', buffer: Buffer.from(csvContent) });

        // 3. Configure and start import
        await expect(page.getByText('Import Expenses')).toBeVisible();
        await page.getByRole('button', { name: 'Start Import' }).click();

        // 4. Verify success toast
        await expect(page.getByText(/Import complete/i)).toBeVisible({ timeout: 20000 });
        await expect(page.getByText(/Added 2 expenses/i)).toBeVisible();

        // 5. Verify expenses are in the table
        await expect(page.getByText('Imported Taxi')).toBeVisible();
        await expect(page.getByText(uniqueImportDesc)).toBeVisible();
    });

    test('should handle invalid CSV rows during import', async ({ page }) => {
        test.slow();
        const validDesc = `Valid Row ${Date.now()}`;

        // 1. Create a CSV with one valid and one invalid row
        const csvContent = 'id,amount,date,category,description\n' +
            `e2e-valid,50,2026-05-01T10:00:00.000Z,Food,${validDesc}\n` +
            'e2e-invalid,NOT_A_NUMBER,invalid-date,Food,Invalid Row';

        // 2. Upload
        const fileChooserPromise = page.waitForEvent('filechooser');
        await page.getByRole('button', { name: /Import CSV/i }).click();
        const fileChooser = await fileChooserPromise;
        await fileChooser.setFiles({ name: 'test-invalid-import.csv', mimeType: 'text/csv', buffer: Buffer.from(csvContent) });

        await expect(page.getByText('Import Expenses')).toBeVisible();
        await page.getByRole('button', { name: 'Start Import' }).click();

        // 3. Verify partial success
        await expect(page.getByText(/Import complete/i)).toBeVisible({ timeout: 20000 });
        await expect(page.getByText(/Added 1 expenses/i)).toBeVisible();
        await expect(page.getByText(/Skipped 1 invalid rows/i)).toBeVisible();

        // 4. Verify only valid row appears
        await expect(page.getByText(validDesc)).toBeVisible();
    });
});
