// spec: specs/Stock-Items-Module-TestPlan.md
// seed: tests/seed.spec.ts

import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { test, expect } from './fixtures/ERPFixtures';
import type { StockItemData } from './pages/StockCategories';

dotenv.config({ path: path.resolve(process.cwd(), 'Environmental/EV.env') });

const BASE_USER = process.env.BASE_USER ?? '';
const BASE_PASS = process.env.BASE_PASS ?? process.env.BASE_PASSWORD ?? '';

function loadStockItems(): StockItemData[] {
  const dataPath = path.resolve(process.cwd(), 'tests/test-data/StockCategories.json');
  const parsedData = JSON.parse(fs.readFileSync(dataPath, 'utf8')) as unknown;

  if (!Array.isArray(parsedData) || parsedData.length === 0) {
    throw new Error('Stock Categories test data must be a non-empty JSON array.');
  }

  return parsedData as StockItemData[];
}

function requireCredentials(): void {
  if (!BASE_USER || !BASE_PASS) {
    throw new Error('Set BASE_USER and BASE_PASS (or BASE_PASSWORD) before running Stock Items tests.');
  }
}

const stockItems = loadStockItems();

test.describe('Stock Items Module Test Suite', () => {
  test.beforeEach(async ({ adminLoginPage }) => {
    requireCredentials();
    await adminLoginPage.launchUrl();
    await adminLoginPage.login(BASE_USER, BASE_PASS);
    await adminLoginPage.verifyLoginSuccess();
  });

  test('Verify Stock Items and Add Stock Item navigation', async ({ stockCategories }) => {
    await stockCategories.navigateToStockItems();
    await expect(stockCategories.page).toHaveURL(/\/a_stock_itemslist\.php\?cmd=resetall(?:[&#]|$)/);

    await stockCategories.navigateToAddStockItem();
    await expect(stockCategories.page).toHaveURL(/\/a_stock_itemsadd\.php(?:[?#]|$)/);
    await expect(stockCategories.categoryDropdown).toBeVisible();
  });

  test('Create Stock Items from JSON test data', async ({ stockCategories }) => {
    for (const stockItem of stockItems) {
      await stockCategories.clickStockItems(
        stockItem.category,
        stockItem.supplier,
        stockItem.stockName,
        stockItem.unitOfMeasurement,
        stockItem.purchasingPrice,
        stockItem.sellingPrice,
        stockItem.notes,
      );

      await expect(stockCategories.page).toHaveURL(/\/a_stock_itemslist\.php(?:[?#]|$)/);

      const stockRow =
        await stockCategories.verifyStockItem(stockItem.stockName);

      await expect(stockRow).toBeVisible();
      await expect(stockRow).toContainText(stockItem.stockName);

      console.log(`Created Stock Item: ${stockItem.stockName}`);
    }
  });

  test('Validate mandatory Stock Name field', async ({ stockCategories }) => {
    await stockCategories.navigateToAddStockItem();

    await stockCategories.categoryDropdown.selectOption('1');
    await stockCategories.supplierDropdown.selectOption('Supplier-00000001854');
    await stockCategories.unitOfMeasurementDrop.selectOption('52');
    await stockCategories.purchasingPriceInputclear.clear();
    await stockCategories.purchasingPriceInput.fill('100');
    await stockCategories.sellingPriceInputclear.clear();
    await stockCategories.sellingPriceInput.fill('150');

    await expect(stockCategories.stockNameInput).toHaveValue('');
    await stockCategories.addButton.click();

    await expect(stockCategories.page).toHaveURL(/\/a_stock_itemsadd\.php(?:[?#]|$)/);
  });
});
