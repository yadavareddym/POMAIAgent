import { expect, type Locator, type Page } from '@playwright/test';

export interface CustomerData {
  customerName: string;
  address: string;
  city: string;
  country: string;
  contactPerson: string;
  phoneNumber: string;
  email: string;
  mobileNumber: string;
  notes: string;
}

export class CustomerPage {
  readonly page: Page;

  private readonly customersMenu: Locator;
  private readonly addIcon: Locator;
  private readonly customerNumberField: Locator;
  private readonly customerNameField: Locator;
  private readonly addressField: Locator;
  private readonly cityField: Locator;
  private readonly countryField: Locator;
  private readonly contactPersonField: Locator;
  private readonly phoneNumberField: Locator;
  private readonly emailField: Locator;
  private readonly mobileNumberField: Locator;
  private readonly notesField: Locator;
  private readonly addButton: Locator;
  private readonly searchPanel: Locator;
  private readonly searchIcon: Locator;
  private readonly searchCustomerNumberField: Locator;
  private readonly searchButton: Locator;
  private readonly customerTableBody: Locator;

  private capturedCustomerNumber = '';

  constructor(page: Page) {
    this.page = page;

    this.customersMenu = page.locator('#mi_a_customers');
    this.addIcon = page
      .locator('a[data-caption="Add"]')
      .first();

    this.customerNumberField = page.getByRole('textbox', {
      name: 'Customer Number *',
      exact: true,
    });
    this.customerNameField = page.getByRole('textbox', {
      name: 'Customer Name *',
      exact: true,
    });
    this.addressField = page.getByRole('textbox', {
      name: 'Address *',
      exact: true,
    });
    this.cityField = page.getByRole('textbox', {
      name: 'City *',
      exact: true,
    });
    this.countryField = page.getByRole('textbox', {
      name: 'Country *',
      exact: true,
    });
    this.contactPersonField = page.getByRole('textbox', {
      name: 'Contact Person *',
      exact: true,
    });
    this.phoneNumberField = page.getByRole('textbox', {
      name: 'Phone Number *',
      exact: true,
    });
    this.emailField = page.getByRole('textbox', {
      name: 'Email *',
      exact: true,
    });
    this.mobileNumberField = page.getByRole('textbox', {
      name: 'Mobile Number *',
      exact: true,
    });
    this.notesField = page.getByRole('textbox', {
      name: 'Notes *',
      exact: true,
    });

    this.addButton = page.locator('#btnAction');

    this.searchPanel = page.locator('#psearch');
    this.searchIcon = page.locator('span[data-caption="Search"]');
    this.searchCustomerNumberField = page.getByRole('textbox', {
      name: 'Search',
      exact: true,
    });
    this.searchButton = page.locator('#btnsubmit');

    this.customerTableBody = page.locator('#tbl_a_customerslist tbody');
  }

  async navigateToAddcustomer(): Promise<void> {
    await expect(this.customersMenu).toBeVisible({ timeout: 10_000 });
    await this.customersMenu.click();

    await expect(this.page).toHaveURL(/\/a_customerslist\.php(?:[?#]|$)/);

    await expect(this.addIcon).toBeVisible({ timeout: 10_000 });
    await this.addIcon.click();

    await expect(this.page).toHaveURL(/\/a_customersadd\.php(?:[?#]|$)/);
    await expect(this.customerNumberField).toBeVisible({ timeout: 10_000 });
  }

  async addCustomer(data: CustomerData): Promise<string> {
    await expect(this.customerNumberField).toBeVisible({ timeout: 10_000 });

    this.capturedCustomerNumber = (
      await this.customerNumberField.inputValue()
    ).trim();

    if (!this.capturedCustomerNumber) {
      throw new Error(
        'Customer Number was not generated on the Add Customer page.',
      );
    }

    await this.customerNameField.fill(data.customerName);
    await this.addressField.fill(data.address);
    await this.cityField.fill(data.city);
    await this.countryField.fill(data.country);
    await this.contactPersonField.fill(data.contactPerson);
    await this.phoneNumberField.fill(data.phoneNumber);
    await this.emailField.fill(data.email);
    await this.mobileNumberField.fill(data.mobileNumber);
    await this.notesField.fill(data.notes);

    let nativeConfirmationFound = false;
    let nativeSuccessFound = false;

    const dialogHandler = async (
      dialog: import('@playwright/test').Dialog,
    ): Promise<void> => {
      if (dialog.type() === 'confirm') {
        nativeConfirmationFound = true;
      }

      if (dialog.type() === 'alert') {
        nativeSuccessFound = true;
      }

      await dialog.accept();
    };

    this.page.on('dialog', dialogHandler);

    try {
      await expect(this.addButton).toBeEnabled();
      await this.addButton.click();

      const confirmationText = this.page.getByText(
        'Add new record?',
        { exact: true },
      );

      if (await confirmationText.isVisible().catch(() => false)) {
        await expect(confirmationText).toBeVisible({ timeout: 10_000 });

        await this.page
          .getByRole('button', { name: 'OK!', exact: true })
          .click();

        nativeConfirmationFound = true;
      }

      await expect(this.page).toHaveURL(
        /\/a_customerslist\.php(?:[?#]|$)/,
        { timeout: 10_000 },
      );

      if (!nativeConfirmationFound) {
        throw new Error(
          'Confirmation popup was not displayed after clicking Add.',
        );
      }

      if (!nativeSuccessFound) {
        const successAlert = this.page.getByText(
          /Add succeeded|successfully|saved|created|added/i,
        );

        if (
          await successAlert.isVisible().catch(() => false)
        ) {
          await expect(successAlert).toBeVisible({
            timeout: 10_000,
          });

          const successOkButton = this.page.getByRole('button', {
            name: 'OK',
            exact: true,
          });

          await expect(successOkButton).toBeEnabled();
          await successOkButton.click();
          nativeSuccessFound = true;
        }
      }
    } finally {
      this.page.off('dialog', dialogHandler);
    }

    return this.capturedCustomerNumber;
  }

  getCustomerNumber(): string {
    if (!this.capturedCustomerNumber) {
      throw new Error(
        'Customer Number is unavailable. Call addCustomer() first.',
      );
    }

    return this.capturedCustomerNumber;
  }

  async customerTable(
    customerNumber = this.capturedCustomerNumber,
  ): Promise<Locator> {
    if (!customerNumber) {
      throw new Error(
        'Customer Number is required for Customer table verification.',
      );
    }

    const searchPanelVisible = await this.searchPanel
      .isVisible()
      .catch(() => false);

    if (!searchPanelVisible) {
      await expect(this.searchIcon).toBeVisible({ timeout: 10_000 });
      await this.searchIcon.click();
      await expect(this.searchPanel).toBeVisible({ timeout: 10_000 });
    }

    await expect(this.searchCustomerNumberField).toBeVisible({
      timeout: 10_000,
    });

    await this.searchCustomerNumberField.clear();
    await this.searchCustomerNumberField.fill(customerNumber);

    await expect(this.searchButton).toBeEnabled();
    await this.searchButton.click();

    await expect(this.page).toHaveURL(
      /\/a_customerslist\.php(?:[?#]|$)/,
    );

    await expect(this.customerTableBody).toBeAttached({
      timeout: 10_000,
    });

    const matchingRows = this.customerTableBody
      .locator('tr')
      .filter({ hasText: customerNumber });

    const rowCount = await matchingRows.count();

    if (rowCount === 0) {
      throw new Error(
        `Customer record was not found for Customer Number: ${customerNumber}`,
      );
    }

    if (rowCount > 1) {
      throw new Error(
        `Duplicate Customer Number found: ${customerNumber} (${rowCount} rows)`,
      );
    }

    const customerRow = matchingRows.first();

    await expect(customerRow).toBeVisible();
    await expect(customerRow).toContainText(customerNumber);

    const completeRow = await customerRow.innerText();
    console.log(`Customer row:\n${completeRow}`);

    return customerRow;
  }
}
