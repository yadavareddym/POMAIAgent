import { expect, type Locator, type Page } from '@playwright/test';

const DEFAULT_LOGIN_URL = 'http://webapp.qedgetech.com/login.php';

export class AdminLoginPage {
  readonly page: Page;
  readonly usernameField: Locator;
  readonly passwordField: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameField = page.getByRole('textbox', { name: 'User Name' });
    this.passwordField = page.getByRole('textbox', { name: 'Password' });
    this.loginButton = page.getByRole('button', { name: 'Login' });
  }

  async launchUrl(): Promise<void> {
    const url = new URL(process.env.BASE_URL?.trim() || DEFAULT_LOGIN_URL);
    if (!url.pathname.endsWith('/login.php')) {
      url.pathname = `${url.pathname.replace(/\/$/, '')}/login.php`;
    }
    await this.page.goto(url.href);
  }

  async enterUsername(username: string): Promise<void> {
    await this.usernameField.fill(username);
  }

  async enterPassword(password: string): Promise<void> {
    await this.passwordField.fill(password);
  }

  async clickLogin(): Promise<void> {
    await this.loginButton.click();
  }

  async login(username: string, password: string): Promise<void> {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLogin();
  }

  async verifyLoginSuccess(): Promise<void> {
    await expect(this.page).toHaveURL(/\/dashboard\.php(?:[?#]|$)/);
    await expect(this.page).toHaveTitle(/Dashboard/);
  }

  async verifyLoginFailure(message: string): Promise<void> {
    await expect(this.page).toHaveURL(/\/login\.php(?:[?#]|$)/);
    await expect(this.page.getByText(message, { exact: true })).toBeVisible();
  }

  async logout(): Promise<void> {
    await this.page.getByRole('link', { name: /Logout/ }).last().click();
    await expect(this.page).toHaveURL(/\/login\.php(?:[?#]|$)/);
  }
}
