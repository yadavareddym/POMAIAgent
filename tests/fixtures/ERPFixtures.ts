import { test as base, expect } from '@playwright/test';
import { AdminLoginPage } from '../pages/AdminLoginPage';
import { SuppliersPage } from '../pages/SuppliersPage';
import { CustomerPage } from '../pages/CustomerPage';
import { StockCategories } from '../pages/StockCategories';

type ERPFixtures = {
  adminLoginPage: AdminLoginPage;
  suppliersPage: SuppliersPage;
  customerPage: CustomerPage;
  stockCategories: StockCategories;
};

export const test = base.extend<ERPFixtures>({
  adminLoginPage: async ({ page }, use) => {
    await use(new AdminLoginPage(page));
  },

  suppliersPage: async ({ page }, use) => {
    await use(new SuppliersPage(page));
  },

  customerPage: async ({ page }, use) => {
    await use(new CustomerPage(page));
  },

  stockCategories: async ({ page }, use) => {
    await use(new StockCategories(page));
  },
});

export { expect };
