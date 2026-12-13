// spec: specs/Customer-Module-TestPlan.md
// seed: tests/seed.spec.ts

import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { test, expect } from './fixtures/ERPFixtures';
import type { CustomerData } from './pages/CustomerPage';

dotenv.config({ path: path.resolve(process.cwd(), 'Environmental/EV.env') });

const BASE_USER = process.env.BASE_USER ?? '';
const BASE_PASS = process.env.BASE_PASS ?? process.env.BASE_PASSWORD ?? '';

function loadCustomerData(): CustomerData[] {
  const dataPath = path.resolve(process.cwd(), 'tests/test-data/customerData.json');
  const parsedData = JSON.parse(fs.readFileSync(dataPath, 'utf8')) as unknown;

  if (!Array.isArray(parsedData) || parsedData.length === 0) {
    throw new Error('Customer test data must be a non-empty JSON array.');
  }

  return parsedData as CustomerData[];
}

function requireCredentials(): void {
  if (!BASE_USER || !BASE_PASS) {
    throw new Error('Set BASE_USER and BASE_PASS (or BASE_PASSWORD) before running Customer tests.');
  }
}

const customers = loadCustomerData();

test.describe('Customer Module', () => {
  test.beforeEach(async ({ adminLoginPage }) => {
    requireCredentials();
    await adminLoginPage.launchUrl();
    await adminLoginPage.login(BASE_USER, BASE_PASS);
    await adminLoginPage.verifyLoginSuccess();
  });

  test('Create and verify all JSON customer records', async ({ customerPage }) => {
    for (const customer of customers) {
      await customerPage.navigateToAddcustomer();
      await expect(customerPage.page).toHaveURL(/\/a_customersadd\.php(?:[?#]|$)/);

      const customerNumber = await customerPage.addCustomer(customer);
      expect(customerNumber).toMatch(/^Customer-\d+$/);

      const customerRow = await customerPage.customerTable(customerNumber);
      await expect(customerRow).toBeVisible();
      await expect(customerRow).toContainText(customerNumber);
      await expect(customerRow).toContainText(customer.customerName);

      console.log(`Verified ${customer.customerName}: ${customerNumber}`);
    }
  });

  test('Reject a Customer Number that is not present in the web table', async ({ customerPage }) => {
    await customerPage.navigateToAddcustomer();
    await customerPage.page.goto('http://webapp.qedgetech.com/a_customerslist.php');

    await expect(
      customerPage.customerTable('Customer-DOES-NOT-EXIST'),
    ).rejects.toThrow(/Customer record was not found/);
  });
});
