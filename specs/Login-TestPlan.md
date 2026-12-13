# ERP Login Test Plan

## Application Overview

# ERP Login Test Plan

## Scope and application observed
Application: Stock Accounting ERP login at `http://webapp.qedgetech.com/login.php`. Explored live in Chromium using Playwright MCP on 2026-12-12. Login page title observed as `Users « Stock Accounting`; successful authentication routes to `dashboard.php` (title `Dashboard « Stock Accounting`).

Observed login controls: visible `User Name` textbox (`#username`, placeholder `User Name`, type text), visible `Password` textbox (`#password`, placeholder `Password`, type password), and visible enabled `Login` submit button (`#btnsubmit`). No native `required`, `minlength`, `maxlength`, `pattern`, or autocomplete constraint was present in the observed controls. The form labels are available in the accessibility snapshot. `Options` expands to the three choices `Auto login until I logout explicitly`, `Save my user name`, and `Always ask for my user name and password`; the last was selected during inspection. Both login inputs were prepopulated by the page on load and again after logout. Do not copy or report those values; confirm whether this behavior is intended and use an approved QA credential vault for future execution.

Observed behavior: both empty fields produce an alert, `Please enter user ID`; empty username produces the same alert; non-empty username with empty password produces `Please enter password`; an invalid non-empty pair produces `Incorrect user ID or password`. A page-supplied prefilled pair successfully routed to `dashboard.php`; clicking Login and pressing Enter from the password field both worked. Dashboard included navigation for Dashboard, Stock Items, Suppliers, Purchases, Customers, Sales, Outstandings, Administrator, Help (Categories), Settings, and Logout, plus Purchases, Sales, Purchases Outstandings, and Sales Outstandings summary panels. Logout routed to `login.php`; browser Back after logout stayed on login; direct navigation to `dashboard.php` after logout redirected to login. No ERP records were edited.

## Design techniques
- **Equivalence partitioning:** valid credentials; unknown username; known username with incorrect password; both unknown/incorrect; empty username; empty password; both empty. Reuse an approved test identity only from the secure QA credential store.
- **Decision table:** exercise all four field-presence/authentication combinations: both blank; username blank/password present; username present/password blank; both present but invalid. Expected observed validation is username-required first, password-required second, then generic authentication failure. Valid credentials form the positive row.
- **Boundary value analysis:** field length constraints were not discoverable from the live HTML. Do not invent a maximum. Case TC_LOGIN_017 is conditional on product/identity requirements supplying an allowed length; then test 0, 1, N-1, N, and N+1 characters for each field (N = documented limit), including any documented minimum. Until requirements are supplied, mark that portion blocked/unverified.
- **Positive and negative testing:** dedicated valid login, invalid combinations, required-field omissions, and session-control cases below.
- **Exploratory testing:** inspect labels, visible/keyboard behavior, Options radio choices, post-login dashboard, logout, browser history, and direct protected-page entry.

## Execution notes and assumptions
- Each case starts with a fresh browser context/session unless the steps explicitly require a preceding authenticated session. If the application auto-populates credentials, clear/replace them as directed; never include actual credentials in this plan or test artifacts.
- Successful-login cases require valid QA credentials supplied through an approved secret store. Do not use shared page defaults or production user data as test data.
- Use only a non-production/approved QA identity. No record creation, editing, deletion, or other ERP data changes are in scope.
- The recorded successful login and logout behavior were observed with the page-supplied prefilled identity. Other credential-specific scenarios require a dedicated approved QA identity and were not individually executed.
- Password rules, lockout threshold, session timeout policy, field length limits, and intended persistence-option semantics were not discoverable; confirm these requirements before asserting product-specific values.
- A favicon request returned HTTP 404 during exploration; it did not prevent login checks and is not part of this test scope.

## Priority definitions
P1 = critical authentication/session protection; P2 = important core flow/usability; P3 = lower risk or dependent on product requirements.

## Test Scenarios

### 1. Login page UI and validation

**Seed:** `tests/seed.spec.ts`

#### 1.1. TC_LOGIN_001 - Verify login controls, labels, and accessibility

**File:** `tests/login/TC_LOGIN_001.spec.ts`

**Steps:**
  1. Preconditions: Start in a fresh browser context at the login URL. Test Data: none; do not capture field contents. Priority: P2. Test Type: UI, exploratory.
    - expect: Login page renders with visible User Name and Password fields and a visible Login button.
  2. Inspect the accessible names, labels, placeholders, field types, and enabled state of the controls.
    - expect: User Name field is a text input with the observed label/placeholder; Password field is a password input with the observed label/placeholder; Login is enabled. No actual value is recorded.

#### 1.2. TC_LOGIN_002 - Verify password masking and button state

**File:** `tests/login/TC_LOGIN_002.spec.ts`

**Steps:**
  1. Preconditions: Fresh login page. Test Data: synthetic non-sensitive text only. Priority: P2. Test Type: UI, security.
    - expect: Login page is open and Login is visible and enabled.
  2. Type a synthetic string into Password and inspect its rendered input type and visible glyphs; do not use or log a real password.
    - expect: Password remains type=password and the entered characters are masked; Login remains enabled.

#### 1.3. TC_LOGIN_003 - Submit valid credentials and reach dashboard

**File:** `tests/login/TC_LOGIN_003.spec.ts`

**Steps:**
  1. Preconditions: Fresh context; approved QA account is available from the organization’s secure credential store. Test Data: approved QA username and password from that store; never paste values into this plan, logs, or screenshots. Priority: P1. Test Type: Positive, authentication.
    - expect: Login page is open.
  2. Enter the approved QA credentials and click Login.
    - expect: Authentication succeeds and the URL changes to dashboard.php; dashboard title/content is visible.

#### 1.4. TC_LOGIN_004 - Verify dashboard navigation and summary elements

**File:** `tests/login/TC_LOGIN_004.spec.ts`

**Steps:**
  1. Preconditions: Successfully authenticated using TC_LOGIN_003 or an approved QA session. Test Data: none. Priority: P1. Test Type: Positive, functional.
    - expect: Dashboard is displayed.
  2. Inspect the visible dashboard navigation and summary panels without editing any ERP records.
    - expect: Dashboard navigation includes Dashboard, Stock Items, Suppliers, Purchases, Customers, Sales, Outstandings, Administrator, Help (Categories), Settings, and Logout; summary panels include Purchases, Sales, Purchases Outstandings, and Sales Outstandings. Assert section labels, not live financial/customer data.

#### 1.5. TC_LOGIN_005 - Reject an invalid username

**File:** `tests/login/TC_LOGIN_005.spec.ts`

**Steps:**
  1. Preconditions: Fresh login page; approved QA account exists. Test Data: unknown synthetic username plus approved QA password obtained securely. Priority: P1. Test Type: Negative, equivalence partition.
    - expect: Login form is available.
  2. Submit the unknown username with the approved QA password.
    - expect: Authentication is denied, the user remains on login.php, and the generic invalid-credentials alert is shown; no protected dashboard content is granted.

#### 1.6. TC_LOGIN_006 - Reject an invalid password

**File:** `tests/login/TC_LOGIN_006.spec.ts`

**Steps:**
  1. Preconditions: Fresh login page; approved QA username available. Test Data: approved QA username plus synthetic incorrect password. Priority: P1. Test Type: Negative, equivalence partition.
    - expect: Login form is available.
  2. Submit the approved QA username with the synthetic incorrect password.
    - expect: Authentication is denied and the generic invalid-credentials alert is shown without disclosing whether the username exists.

#### 1.7. TC_LOGIN_007 - Validate both fields empty

**File:** `tests/login/TC_LOGIN_007.spec.ts`

**Steps:**
  1. Preconditions: Fresh login page. Test Data: username empty and password empty. Priority: P1. Test Type: Negative, decision table.
    - expect: Login form is available.
  2. Clear both fields and click Login.
    - expect: Observed behavior: an alert says `Please enter user ID`; login remains unauthenticated on login.php.

#### 1.8. TC_LOGIN_008 - Validate username empty with password present

**File:** `tests/login/TC_LOGIN_008.spec.ts`

**Steps:**
  1. Preconditions: Fresh login page. Test Data: blank username and a synthetic non-empty password. Priority: P1. Test Type: Negative, decision table.
    - expect: Login form is available.
  2. Clear username, retain a non-empty password, and click Login.
    - expect: Observed behavior: an alert says `Please enter user ID`; no authentication occurs.

#### 1.9. TC_LOGIN_009 - Validate password empty with username present

**File:** `tests/login/TC_LOGIN_009.spec.ts`

**Steps:**
  1. Preconditions: Fresh login page. Test Data: synthetic non-empty username and blank password. Priority: P1. Test Type: Negative, decision table.
    - expect: Login form is available.
  2. Enter a non-empty username, clear Password, and click Login.
    - expect: Observed behavior: an alert says `Please enter password`; no authentication occurs.

#### 1.10. TC_LOGIN_010 - Reject invalid username and password combination

**File:** `tests/login/TC_LOGIN_010.spec.ts`

**Steps:**
  1. Preconditions: Fresh login page. Test Data: unknown synthetic username and synthetic incorrect password; do not reuse real credentials. Priority: P1. Test Type: Negative, decision table, equivalence partition.
    - expect: Login form is available.
  2. Submit both non-empty invalid values.
    - expect: Observed behavior: an alert says `Incorrect user ID or password`; the response does not reveal which credential was incorrect and the page remains unauthenticated.

#### 1.11. TC_LOGIN_011 - Verify keyboard tab navigation

**File:** `tests/login/TC_LOGIN_011.spec.ts`

**Steps:**
  1. Preconditions: Fresh login page. Test Data: none. Priority: P2. Test Type: UI, accessibility, exploratory.
    - expect: Username, password, and Login controls are visible and keyboard operable.
  2. Focus User Name and press Tab once; continue with Tab through the login controls.
    - expect: Focus proceeds from username to password to Login in a logical order, with a visible focus indication and no skipped/hidden control unexpectedly receiving focus.

#### 1.12. TC_LOGIN_012 - Submit login with Enter key

**File:** `tests/login/TC_LOGIN_012.spec.ts`

**Steps:**
  1. Preconditions: Fresh login page; approved QA credentials are available securely. Test Data: approved QA credentials only from secret storage. Priority: P2. Test Type: UI, positive, keyboard.
    - expect: Login form is open.
  2. Enter approved QA values, focus Password, and press Enter.
    - expect: Form submits once and valid credentials navigate to dashboard.php; invalid values show the same validation/authentication response as clicking Login.

#### 1.13. TC_LOGIN_013 - Verify login persistence options

**File:** `tests/login/TC_LOGIN_013.spec.ts`

**Steps:**
  1. Preconditions: Fresh login page. Test Data: none. Priority: P3. Test Type: UI, exploratory, session.
    - expect: Login page exposes the Options control.
  2. Expand Options and inspect each radio choice and selected state; do not enable persistence unless explicitly approved for the disposable test account.
    - expect: The three observed options are present: Auto login until I logout explicitly, Save my user name, and Always ask for my user name and password. Verify the default and persistence effects against approved product requirements; do not assume semantics beyond the displayed labels.

### 2. Session and access control

**Seed:** `tests/seed.spec.ts`

#### 2.1. TC_LOGIN_014 - Verify logout clears authenticated session

**File:** `tests/login/TC_LOGIN_014.spec.ts`

**Steps:**
  1. Preconditions: Fresh browser context with a successful approved QA login. Test Data: approved QA account from secure storage. Priority: P1. Test Type: Security, session.
    - expect: Dashboard is displayed and Logout is available.
  2. Click the dashboard Logout navigation link.
    - expect: Browser is routed to login.php and protected dashboard content is no longer available.

#### 2.2. TC_LOGIN_015 - Verify browser Back after logout

**File:** `tests/login/TC_LOGIN_015.spec.ts`

**Steps:**
  1. Preconditions: Successfully authenticate, then use application Logout. Test Data: approved QA account from secure storage. Priority: P1. Test Type: Security, session, navigation.
    - expect: Logout has returned the browser to login.php.
  2. Press browser Back once.
    - expect: Observed behavior: browser remains on login.php; authenticated dashboard is not restored. If browser cache presents stale content, verify protected actions still require authentication and document the result.

#### 2.3. TC_LOGIN_016 - Block direct access to dashboard without a session

**File:** `tests/login/TC_LOGIN_016.spec.ts`

**Steps:**
  1. Preconditions: Fresh browser context with no authenticated session, or logout first. Test Data: direct URL `http://webapp.qedgetech.com/dashboard.php`. Priority: P1. Test Type: Security, authorization.
    - expect: No authenticated dashboard session exists.
  2. Navigate directly to the protected dashboard URL.
    - expect: Observed behavior: application redirects to login.php and does not expose protected dashboard content.

#### 2.4. TC_LOGIN_017 - Validate field length boundaries when requirements are available

**File:** `tests/login/TC_LOGIN_017.spec.ts`

**Steps:**
  1. Preconditions: Product/identity requirements specify minimum and maximum lengths for username and password. Current page inspection found no native min/max/pattern attributes, so this case is blocked until limits are confirmed. Test Data: lengths 0, 1, N-1, N, and N+1 for each field; N is the documented limit, not an assumed value. Priority: P3. Test Type: Boundary Value Analysis, negative/positive.
    - expect: Do not execute with invented limits. Once documented, values within allowed bounds are processed normally; values below/above documented bounds receive the specified validation and are not silently truncated or accepted. Record the observed behavior for each boundary.
