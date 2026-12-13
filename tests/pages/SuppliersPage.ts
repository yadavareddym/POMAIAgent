import { expect, type Locator, type Page } from '@playwright/test';

export interface SupplierData {
  supplierName: string;
  address: string;
  city: string;
  country: string;
  contactPerson: string;
  phoneNumber: string;
  email: string;
  mobileNumber: string;
  notes: string;
}

export class SuppliersPage {
  readonly page: Page;

  private readonly suppliersMenu: Locator;
  private readonly addIcon: Locator;
  private readonly supplierNumberField: Locator;
  private readonly supplierNameField: Locator;
  private readonly addressField: Locator;
  private readonly cityField: Locator;
  private readonly countryField: Locator;
  private readonly contactPersonField: Locator;
  private readonly phoneNumberField: Locator;
  private readonly emailField: Locator;
  private readonly mobileNumberField: Locator;
  private readonly notesField: Locator;
  private readonly addButton: Locator;
  private readonly searchPanelLink: Locator;
  private readonly searchSupplierNumberField: Locator;
  private readonly searchButton: Locator;
  private readonly supplierTableLocator: Locator;
  private readonly addConfirmationText: Locator;
  private readonly addConfirmationOkButton: Locator;

  private capturedSupplierNumber = '';

  constructor(page: Page) {
    this.page = page;

    this.suppliersMenu = page.getByRole('link', { name: 'Suppliers', exact: true }).first();
    this.addIcon = page.getByRole('link', { name: '+', exact: true }).first();

    this.supplierNumberField = page.getByRole('textbox', { name: 'Supplier Number *', exact: true });
    this.supplierNameField = page.getByRole('textbox', { name: 'Supplier Name *', exact: true });
    this.addressField = page.getByRole('textbox', { name: 'Address *', exact: true });
    this.cityField = page.getByRole('textbox', { name: 'City *', exact: true });
    this.countryField = page.getByRole('textbox', { name: 'Country *', exact: true });
    this.contactPersonField = page.getByRole('textbox', { name: 'Contact Person *', exact: true });
    this.phoneNumberField = page.getByRole('textbox', { name: 'Phone Number *', exact: true });
    this.emailField = page.getByRole('textbox', { name: 'Email *', exact: true });
    this.mobileNumberField = page.getByRole('textbox', { name: 'Mobile Number *', exact: true });
    this.notesField = page.getByRole('textbox', { name: 'Notes *', exact: true });
    this.addButton = page.getByRole('button', { name: 'Add', exact: true });

    this.searchPanelLink = page.locator('a[href*="a_supplierssrch.php"]').first();
    this.searchSupplierNumberField = page.getByRole('textbox', { name: 'Supplier Number', exact: true });
    this.searchButton = page.getByRole('button', { name: 'Search', exact: true });
    this.addConfirmationText = page.getByText('Add new record?', { exact: true });
    this.addConfirmationOkButton = page.getByRole('button', { name: 'OK!', exact: true });

    const supplierNumberHeader = page.getByRole('columnheader', {
      name: 'Supplier Number',
      exact: true,
    });

    this.supplierTableLocator = page
      .getByRole('table')
      .filter({ has: supplierNumberHeader })
      .first();
  }

  async navigateToAddSupplier(): Promise<void> {
    await expect(this.suppliersMenu).toBeVisible({ timeout: 10_000 });
    await this.suppliersMenu.click();
    await expect(this.page).toHaveURL(/\/a_supplierslist\.php(?:[?#]|$)/);

    await expect(this.addIcon).toBeVisible({ timeout: 10_000 });
    await this.addIcon.click();

    await expect(this.page).toHaveURL(/\/a_suppliersadd\.php(?:[?#]|$)/);
    await expect(this.supplierNumberField).toBeVisible({ timeout: 10_000 });
  }

  async addSupplier(data: SupplierData): Promise<string> {
    await expect(this.supplierNumberField).toBeVisible({ timeout: 10_000 });

    this.capturedSupplierNumber = (await this.supplierNumberField.inputValue()).trim();

    if (!this.capturedSupplierNumber) {
      throw new Error('Supplier Number was not generated on the Add Supplier page.');
    }

    await this.supplierNameField.fill(data.supplierName);
    await this.addressField.fill(data.address);
    await this.cityField.fill(data.city);
    await this.countryField.fill(data.country);
    await this.contactPersonField.fill(data.contactPerson);
    await this.phoneNumberField.fill(data.phoneNumber);
    await this.emailField.fill(data.email);
    await this.mobileNumberField.fill(data.mobileNumber);
    await this.notesField.fill(data.notes);

    const capturedNativeDialogs: Array<{ type: string; message: string }> = [];

    const dialogHandler = async (
      dialog: import('@playwright/test').Dialog,
    ): Promise<void> => {
      capturedNativeDialogs.push({
        type: dialog.type(),
        message: dialog.message(),
      });
      await dialog.accept();
    };

    this.page.on('dialog', dialogHandler);

    try {
      await expect(this.addButton).toBeEnabled();
      await this.addButton.click();

      await expect(this.addConfirmationText).toBeVisible({ timeout: 10_000 });
      await expect(this.addConfirmationOkButton).toBeEnabled();
      await this.addConfirmationOkButton.click();

      await expect(this.page).toHaveURL(/\/a_supplierslist\.php(?:[?#]|$)/, {
        timeout: 10_000,
      });

      if (
        capturedNativeDialogs.length > 0 &&
        !capturedNativeDialogs.some((dialog) => dialog.type === 'alert')
      ) {
        throw new Error(
          `Success alert was not displayed. Captured dialogs: ${JSON.stringify(capturedNativeDialogs)}`,
        );
      }
    } finally {
      this.page.off('dialog', dialogHandler);
    }

    return this.capturedSupplierNumber;
  }

  getSupplierNumber(): string {
    if (!this.capturedSupplierNumber) {
      throw new Error('Supplier Number is unavailable. Call addSupplier() first.');
    }

    return this.capturedSupplierNumber;
  }

  async supplierTable(supplierNumber = this.capturedSupplierNumber): Promise<Locator> {
    if (!supplierNumber) {
      throw new Error('Supplier Number is required for table verification.');
    }

    const searchFieldVisible = await this.searchSupplierNumberField
      .isVisible()
      .catch(() => false);

    if (!searchFieldVisible) {
      await expect(this.searchPanelLink).toBeVisible({ timeout: 10_000 });
      await this.searchPanelLink.click();
      await expect(this.page).toHaveURL(/\/a_supplierssrch\.php(?:[?#]|$)/);
    }

    await expect(this.searchSupplierNumberField).toBeVisible({ timeout: 10_000 });
    await this.searchSupplierNumberField.clear();
    await this.searchSupplierNumberField.fill(supplierNumber);

    await expect(this.searchButton).toBeEnabled();
    await this.searchButton.click();
    await expect(this.page).toHaveURL(/\/a_supplierslist\.php(?:[?#]|$)/);

    await expect(this.supplierTableLocator).toBeVisible({ timeout: 10_000 });

    const matchingRows = this.page
      .getByRole('row')
      .filter({ hasText: supplierNumber });

    const matchCount = await matchingRows.count();

    if (matchCount === 0) {
      throw new Error(`Supplier record was not found for Supplier Number: ${supplierNumber}`);
    }

    if (matchCount > 1) {
      throw new Error(
        `Duplicate Supplier Number found: ${supplierNumber} (${matchCount} rows)`,
      );
    }

    const supplierRow = matchingRows.first();
    await expect(supplierRow).toBeVisible();
    await expect(supplierRow).toContainText(supplierNumber);

    console.log(`Supplier row: ${(await supplierRow.allTextContents()).join(' | ')}`);

    return supplierRow;
  }
}
