
import { expect } from '@playwright/test';
import { test } from './fixtures/ERPFixtures';

const BASE_USER = process.env.BASE_USER ?? '';
const BASE_PASS =
  process.env.BASE_PASS ?? process.env.BASE_PASSWORD ?? '';

const DEFAULT_LOGIN_URL = 'http://webapp.qedgetech.com/login.php';

function getDashboardUrl(): string {
  const url = new URL(
    process.env.BASE_URL?.trim() || DEFAULT_LOGIN_URL
  );

  if (url.pathname.endsWith('/login.php')) {
    url.pathname = url.pathname.replace(
      /login\.php$/,
      'dashboard.php'
    );
  } else {
    url.pathname = `${url.pathname.replace(/\/$/, '')}/dashboard.php`;
  }

  url.search = '';
  return url.href;
}

const requiresCredentials = !BASE_USER || !BASE_PASS;

const credentialSkipReason =
  'Set BASE_USER and BASE_PASS (or BASE_PASSWORD) in environmental.env.';

test.describe('Login Page UI and Validation', () => {

  test.beforeEach(async ({ adminLoginPage }) => {
    await adminLoginPage.launchUrl();
  });

  test('TC_LOGIN_001 - Verify login controls, labels and accessibility', async ({ page }) => {

    const username = page.getByRole('textbox', { name: 'User Name' });
    const password = page.getByRole('textbox', { name: 'Password' });
    const loginButton = page.getByRole('button', { name: 'Login' });

    await expect(username).toBeVisible();
    await expect(username).toHaveAttribute('type', 'text');
    await expect(username).toHaveAttribute('placeholder', 'User Name');

    await expect(password).toBeVisible();
    await expect(password).toHaveAttribute('type', 'password');
    await expect(password).toHaveAttribute('placeholder', 'Password');

    await expect(loginButton).toBeVisible();
    await expect(loginButton).toBeEnabled();
  });

  test('TC_LOGIN_002 - Verify password masking and button state', async ({ page }) => {

    const password = page.getByRole('textbox', { name: 'Password' });

    await password.fill('synthetic-mask-check');

    await expect(password).toHaveAttribute('type', 'password');
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Login' })).toBeEnabled();
  });

  test('TC_LOGIN_003 - Submit valid credentials and reach dashboard', async ({ adminLoginPage }) => {

    test.skip(requiresCredentials, credentialSkipReason);

    await adminLoginPage.login(BASE_USER, BASE_PASS);
    await adminLoginPage.verifyLoginSuccess();
  });

  test('TC_LOGIN_004 - Verify dashboard navigation and summary elements', async ({ adminLoginPage, page }) => {

    test.skip(requiresCredentials, credentialSkipReason);

    await adminLoginPage.login(BASE_USER, BASE_PASS);
    await adminLoginPage.verifyLoginSuccess();

    const navigationNames: Array<string | RegExp> = [
      'Dashboard',
      'Stock Items',
      'Suppliers',
      'Purchases',
      'Customers',
      'Sales',
      'Outstandings',
      'Administrator',
      /Help \(Categories\)/,
      /Settings/
    ];

    for (const name of navigationNames) {
      await expect(page.getByRole('link', { name })).toBeVisible();
    }

    await expect(
      page.getByRole('link', { name: /Logout/ }).last()
    ).toBeVisible();

    for (const label of [
      'Purchases Outstandings',
      'Sales Outstandings'
    ]) {
      await expect(
        page.locator('#ewContentColumn').getByText(label, { exact: true })
      ).toBeVisible();
    }
  });

  test('TC_LOGIN_005 - Reject an invalid username', async ({ adminLoginPage }) => {

    test.skip(!BASE_PASS, 'BASE_PASS or BASE_PASSWORD is required.');

    await adminLoginPage.login('qa-invalid-user', BASE_PASS);
    await adminLoginPage.verifyLoginFailure(
      'Incorrect user ID or password'
    );
  });

  test('TC_LOGIN_006 - Reject an invalid password', async ({ adminLoginPage }) => {

    test.skip(!BASE_USER, 'BASE_USER is required.');

    await adminLoginPage.login(BASE_USER, 'invalid-sample-only');
    await adminLoginPage.verifyLoginFailure(
      'Incorrect user ID or password'
    );
  });

  test('TC_LOGIN_007 - Validate both fields empty', async ({ adminLoginPage }) => {

    await adminLoginPage.enterUsername('');
    await adminLoginPage.enterPassword('');
    await adminLoginPage.clickLogin();

    await adminLoginPage.verifyLoginFailure('Please enter user ID');
  });

  test('TC_LOGIN_008 - Validate username empty with password present', async ({ adminLoginPage }) => {

    await adminLoginPage.enterUsername('');
    await adminLoginPage.enterPassword('synthetic-non-empty');
    await adminLoginPage.clickLogin();

    await adminLoginPage.verifyLoginFailure('Please enter user ID');
  });

  test('TC_LOGIN_009 - Validate password empty with username present', async ({ adminLoginPage }) => {

    await adminLoginPage.enterUsername('qa-invalid-user');
    await adminLoginPage.enterPassword('');
    await adminLoginPage.clickLogin();

    await adminLoginPage.verifyLoginFailure('Please enter password');
  });

  test('TC_LOGIN_010 - Reject invalid username and password combination', async ({ adminLoginPage }) => {

    await adminLoginPage.login(
      'qa-invalid-user',
      'invalid-sample-only'
    );

    await adminLoginPage.verifyLoginFailure(
      'Incorrect user ID or password'
    );
  });

  test('TC_LOGIN_011 - Verify keyboard tab navigation', async ({ page }) => {

    const username = page.getByRole('textbox', { name: 'User Name' });
    const password = page.getByRole('textbox', { name: 'Password' });
    const loginButton = page.getByRole('button', { name: 'Login' });

    await username.focus();

    await page.keyboard.press('Tab');
    await expect(password).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(loginButton).toBeFocused();
  });

  test('TC_LOGIN_012 - Submit login with Enter key', async ({ adminLoginPage, page }) => {

    test.skip(requiresCredentials, credentialSkipReason);

    await adminLoginPage.enterUsername(BASE_USER);
    await adminLoginPage.enterPassword(BASE_PASS);

    await page.getByRole('textbox', { name: 'Password' }).press('Enter');

    await adminLoginPage.verifyLoginSuccess();
  });

  test('TC_LOGIN_013 - Verify login persistence options', async ({ page }) => {

    await page.getByText('Options', { exact: true }).click();

    await expect(
      page.getByRole('radio', {
        name: 'Auto login until I logout explicitly'
      })
    ).toBeVisible();

    await expect(
      page.getByRole('radio', { name: 'Save my user name' })
    ).toBeVisible();

    const alwaysAsk = page.getByRole('radio', {
      name: 'Always ask for my user name and password'
    });

    await expect(alwaysAsk).toBeVisible();
    await expect(alwaysAsk).toBeChecked();
  });
});

test.describe('Session and Access Control', () => {

  test.beforeEach(async ({ adminLoginPage }) => {
    await adminLoginPage.launchUrl();
  });

  test('TC_LOGIN_014 - Verify logout clears authenticated session', async ({ adminLoginPage }) => {

    test.skip(requiresCredentials, credentialSkipReason);

    await adminLoginPage.login(BASE_USER, BASE_PASS);
    await adminLoginPage.verifyLoginSuccess();

    await adminLoginPage.logout();

    await expect(
      adminLoginPage.page.getByRole('button', { name: 'Login' })
    ).toBeVisible();
  });

  test('TC_LOGIN_015 - Verify browser Back after logout', async ({ adminLoginPage, page }) => {

    test.skip(requiresCredentials, credentialSkipReason);

    await adminLoginPage.login(BASE_USER, BASE_PASS);
    await adminLoginPage.verifyLoginSuccess();

    await adminLoginPage.logout();
    await page.goBack();

    await expect(page).toHaveURL(/\/login\.php(?:[?#]|$)/);

    await expect(
      page.getByRole('button', { name: 'Login' })
    ).toBeVisible();
  });

  test('TC_LOGIN_016 - Block direct access to dashboard without a session', async ({ page }) => {

    await page.goto(getDashboardUrl());

    await expect(page).toHaveURL(/\/login\.php(?:[?#]|$)/);

    await expect(
      page.getByRole('button', { name: 'Login' })
    ).toBeVisible();
  });

  test('TC_LOGIN_017 - Validate field length boundaries', async () => {

    test.skip(
      true,
      'Username/password minimum and maximum length requirements are not documented.'
    );
  });
});
