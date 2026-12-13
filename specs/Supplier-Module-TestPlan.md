# Supplier Module Automation Test Plan

## Application Overview

Validate the ERP Supplier add and search workflow with Playwright TypeScript, including generated supplier numbers, native dialogs, search-panel handling, table verification, and duplicate/missing-record error conditions.

## Test Scenarios

### 1. Supplier Happy Path

**Seed:** `tests/seed.spec.ts`

#### 1.1. Create and verify supplier

**File:** `tests/supplier.spec.ts`

**Steps:**
  1. Launch login page, authenticate with valid environment credentials, and reach Dashboard.
    - expect: Dashboard URL is displayed.
    - expect: Suppliers navigation link is visible.
  2. Click Suppliers, then click the Add (+) control.
    - expect: Supplier list is loaded.
    - expect: Add Supplier page URL is displayed.
    - expect: Supplier Number field is visible and populated.
  3. Fill all supplier fields from test data and click Add.
    - expect: A confirmation dialog is displayed and accepted.
    - expect: A success alert is displayed and accepted.
    - expect: Supplier list page is displayed.
  4. Open Search if needed, clear Supplier Number input, search for the generated number, and inspect the table.
    - expect: Exactly one matching supplier row is visible.
    - expect: Row contains the generated Supplier Number and supplier name.
    - expect: The complete row is printed to test output.

#### 1.2. Reject missing generated supplier number

**File:** `tests/supplier.spec.ts`

**Steps:**
  1. Open Add Supplier and clear or remove the generated Supplier Number value.
    - expect: A meaningful validation error is raised before submission.

#### 1.3. Confirm missing confirmation dialog

**File:** `tests/supplier.spec.ts`

**Steps:**
  1. Fill all required fields and click Add while monitoring native dialogs.
    - expect: If no confirmation dialog is displayed, the test reports confirmation popup was not displayed.

#### 1.4. Reject missing or duplicate table record

**File:** `tests/supplier.spec.ts`

**Steps:**
  1. Search with an unknown Supplier Number.
    - expect: No row is found and the test reports Supplier record was not found.
  2. Search with a generated number that produces more than one matching row.
    - expect: Duplicate Supplier Number is detected and the test reports the duplicate row count.
