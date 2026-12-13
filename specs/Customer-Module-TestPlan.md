# Customer Module Automation Test Plan

## Application Overview

Validate JSON-driven customer creation and verification in the ERP Customer module.

## Test Scenarios

### 1. Customer Happy Path

**Seed:** `tests/seed.spec.ts`

#### 1.1. Create and verify five JSON customers

**File:** `tests/customer.spec.ts`

**Steps:**
  1. Login with existing ERP credentials and reach Dashboard.
    - expect: Dashboard URL is displayed.
    - expect: Customers navigation link is visible.
  2. Loop through five JSON records, navigate to Add Customer for each record, fill fields, and submit.
    - expect: Each generated Customer Number is captured.
    - expect: Add confirmation popup is accepted.
    - expect: Customer list page is displayed.
  3. Search by each generated Customer Number and inspect #tbl_a_customerslist tbody.
    - expect: Exactly one matching customer row is visible.
    - expect: The row contains the generated Customer Number and customer name.
    - expect: The complete row innerText is printed.
