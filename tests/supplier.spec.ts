// spec: specs/Supplier-Module-TestPlan.md
// seed: tests/seed.spec.ts

import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { test, expect } from './fixtures/ERPFixtures';
import type { SupplierData } from './pages/SuppliersPage';

dotenv.config({
  path: path.resolve(process.cwd(), 'Environmental/EV.env'),
});

const BASE_USER = process.env.BASE_USER ?? '';
const BASE_PASS = process.env.BASE_PASS ?? process.env.BASE_PASSWORD ?? '';

function loadSupplierData(): SupplierData[] {
  const dataPath = path.resolve(process.cwd(), 'tests/test-data/supplier.json');
  const parsedData = JSON.parse(fs.readFileSync(dataPath, 'utf8')) as unknown;

  if (!Array.isArray(parsedData) || parsedData.length === 0) {
    throw new Error('Supplier test data must be a non-empty JSON array.');
  }

  return parsedData as SupplierData[];
}

function requireCredentials(): void {
  if (!BASE_USER || !BASE_PASS) {
    throw new Error('Set BASE_USER and BASE_PASS (or BASE_PASSWORD) before running Supplier tests.');
  }
}

test.describe('Supplier Module', () => {
  test('Create supplier and verify the Supplier Number in the web table', async ({
    adminLoginPage,
    suppliersPage,
  }) => {
    requireCredentials();
    const supplierData = loadSupplierData()[0];

    await adminLoginPage.launchUrl();
    await adminLoginPage.login(BASE_USER, BASE_PASS);
    await adminLoginPage.verifyLoginSuccess();

    await suppliersPage.navigateToAddSupplier();

    const supplierNumber = await suppliersPage.addSupplier(supplierData);

    expect(supplierNumber).toMatch(/^Supplier-\d+$/);

    const supplierRow = await suppliersPage.supplierTable(supplierNumber);

    await expect(supplierRow).toBeVisible();
    await expect(supplierRow).toContainText(supplierNumber);
    await expect(supplierRow).toContainText(supplierData.supplierName);

    console.log(`Verified Supplier Number: ${supplierNumber}`);
  });

  test('Reject a Supplier Number that is not present in the web table', async ({
    adminLoginPage,
    suppliersPage,
  }) => {
    requireCredentials();

    await adminLoginPage.launchUrl();
    await adminLoginPage.login(BASE_USER, BASE_PASS);
    await adminLoginPage.verifyLoginSuccess();

    await suppliersPage.navigateToAddSupplier();
    await suppliersPage.page.goto('http://webapp.qedgetech.com/a_supplierslist.php');

    await expect(
      suppliersPage.supplierTable('Supplier-DOES-NOT-EXIST'),
    ).rejects.toThrow(/Supplier record was not found/);
  });
});
