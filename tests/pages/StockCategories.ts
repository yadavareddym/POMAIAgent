import { expect, type Locator, type Page } from '@playwright/test';

export interface StockItemData {
  category: string;
  supplier: string;
  stockName: string;
  unitOfMeasurement: string;
  purchasingPrice: string;
  sellingPrice: string;
  notes: string;
}

export class StockCategories {
  readonly page: Page;

  readonly stockitemLink: Locator;
  readonly addLink: Locator;
  readonly categoryDropdown: Locator;
  readonly supplierDropdown: Locator;
  readonly stockNameInput: Locator;
  readonly unitOfMeasurementDrop: Locator;
  readonly purchasingPriceInputclear: Locator;
  readonly purchasingPriceInput: Locator;
  readonly sellingPriceInputclear: Locator;
  readonly sellingPriceInput: Locator;
  readonly notesInput: Locator;
  readonly addButton: Locator;
  readonly okExclamationButton: Locator;
  readonly okButton: Locator;
  readonly searchPanelLink: Locator;
  readonly searchStockNameField: Locator;
  readonly stockSearchButton: Locator;
  readonly stockTableBody: Locator;

  constructor(page: Page) {
    this.page = page;

    this.stockitemLink = page.getByRole('link', {
      name: 'Stock Items',
      exact: true,
    }).first();
    this.addLink = page.locator('[data-phrase="AddLink"]').first();
    this.categoryDropdown = page.locator('#x_Category');
    this.supplierDropdown = page.locator('#x_Supplier_Number');
    this.stockNameInput = page.locator('#x_Stock_Name');
    this.unitOfMeasurementDrop = page.locator('#x_Unit_Of_Measurement');
    this.purchasingPriceInputclear = page.locator('#x_Purchasing_Price');
    this.purchasingPriceInput = page.locator('#x_Purchasing_Price');
    this.sellingPriceInputclear = page.locator('#x_Selling_Price');
    this.sellingPriceInput = page.locator('#x_Selling_Price');
    this.notesInput = page.locator('#x_Notes');
    this.addButton = page.locator('#btnAction');
    this.okExclamationButton = page.getByRole('button', {
      name: 'OK!',
      exact: true,
    });
    this.okButton = page.getByRole('button', {
      name: 'OK',
      exact: true,
    });
    this.searchPanelLink = page.locator(
      'a[href*="a_stock_itemssrch.php"]',
    ).first();
    this.searchStockNameField = page.getByRole('textbox', {
      name: 'Stock Name',
      exact: true,
    });
    this.stockSearchButton = page.getByRole('button', {
      name: 'Search',
      exact: true,
    });
    this.stockTableBody = page.locator(
      '#tbl_a_stock_itemslist tbody',
    );
  }

  async navigateToStockItems(): Promise<void> {
    await expect(this.stockitemLink).toBeVisible({ timeout: 10_000 });
    await this.stockitemLink.click();
    await expect(this.page).toHaveURL(
      /\/a_stock_itemslist\.php\?cmd=resetall(?:[&#]|$)/,
    );
  }

  async navigateToAddStockItem(): Promise<void> {
    await this.navigateToStockItems();

    const addLink = this.page
      .locator('a[data-caption="Add"][href*="a_stock_itemsadd.php"]')
      .first();

    await expect(addLink).toBeVisible({ timeout: 10_000 });
    await addLink.click();

    await expect(this.page).toHaveURL(
      /\/a_stock_itemsadd\.php(?:[?#]|$)/,
    );
    await expect(this.categoryDropdown).toBeVisible({ timeout: 10_000 });
  }

  async clickStockItems(
    catDropdown: string,
    supdrpdown: string,
    stnameinput: string,
    mdropdown: string,
    pprice: string,
    sprice: string,
    note: string,
  ): Promise<void> {
    await this.navigateToAddStockItem();

    await expect(this.categoryDropdown).toBeEnabled();
    await this.categoryDropdown.selectOption(catDropdown);

    await expect(this.supplierDropdown).toBeEnabled();
    await this.supplierDropdown.selectOption(supdrpdown);

    await this.stockNameInput.fill(stnameinput);

    await expect(this.unitOfMeasurementDrop).toBeEnabled();
    await this.unitOfMeasurementDrop.selectOption(mdropdown);

    await this.purchasingPriceInputclear.clear();
    await this.purchasingPriceInput.fill(pprice);

    await this.sellingPriceInputclear.clear();
    await this.sellingPriceInput.fill(sprice);

    await this.notesInput.fill(note);

    await expect(this.categoryDropdown).toHaveValue(catDropdown);
    await expect(this.supplierDropdown).toHaveValue(supdrpdown);
    await expect(this.stockNameInput).toHaveValue(stnameinput);
    await expect(this.unitOfMeasurementDrop).toHaveValue(mdropdown);
    await expect
      .poll(async () => Number(await this.purchasingPriceInput.inputValue()))
      .toBe(Number(pprice));
    await expect
      .poll(async () => Number(await this.sellingPriceInput.inputValue()))
      .toBe(Number(sprice));
    await expect(this.notesInput).toHaveValue(note);

    await expect(this.addButton).toBeEnabled();
    await this.addButton.click();

    await expect(this.page.getByText('Add new record?', { exact: true }))
      .toBeVisible({ timeout: 10_000 });
    await expect(this.okExclamationButton).toBeEnabled();
    await this.okExclamationButton.click();

    await expect(this.page).toHaveURL(
      /\/a_stock_itemslist\.php(?:[?#]|$)/,
      { timeout: 10_000 },
    );

    if (await this.okButton.isVisible().catch(() => false)) {
      await expect(this.okButton).toBeEnabled();
      await this.okButton.click();
    }
  }

  async verifyStockItem(stockName: string): Promise<Locator> {
    if (!stockName) {
      throw new Error('Stock Name is required for table verification.');
    }

    const searchFieldVisible = await this.searchStockNameField
      .isVisible()
      .catch(() => false);

    if (!searchFieldVisible) {
      await expect(this.searchPanelLink).toBeVisible({
        timeout: 10_000,
      });
      await this.searchPanelLink.click();
      await expect(this.page).toHaveURL(
        /\/a_stock_itemssrch\.php(?:[?#]|$)/,
      );
    }

    await expect(this.searchStockNameField).toBeVisible({
      timeout: 10_000,
    });
    await this.searchStockNameField.clear();
    await this.searchStockNameField.fill(stockName);

    await expect(this.stockSearchButton).toBeEnabled();
    await this.stockSearchButton.click();
    await expect(this.page).toHaveURL(
      /\/a_stock_itemslist\.php(?:[?#]|$)/,
    );

    const matchingRows = this.stockTableBody
      .locator('tr')
      .filter({ hasText: stockName });

    const rowCount = await matchingRows.count();

    if (rowCount === 0) {
      throw new Error(
        `Stock Item record was not found for Stock Name: ${stockName}`,
      );
    }

    const stockRow = matchingRows.first();
    await expect(stockRow).toBeVisible();
    await expect(stockRow).toContainText(stockName);

    console.log(`Stock row:\n${await stockRow.innerText()}`);
    return stockRow;
  }
}
