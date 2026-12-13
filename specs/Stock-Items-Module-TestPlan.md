# Stock Items Module Automation Test Plan

## Application Overview

Validate JSON-driven Stock Item creation and mandatory field behavior in the ERP Stock Items module using live Category, Supplier, and Unit of Measurement option values.

## Test Scenarios

### 1. Stock Items Happy Path

**Seed:** `tests/seed.spec.ts`

#### 1.1. Create and verify JSON stock items

**File:** `tests/StockCategories.spec.ts`

**Steps:**
  1. Login and navigate to Stock Items list.
    - expect: Stock Items URL is displayed.
    - expect: Add link is visible.
  2. Open Add Stock Item and fill Category, Supplier, Stock Name, Unit of Measurement, prices, and Notes from JSON.
    - expect: All fields contain the selected or entered values.
    - expect: Add button is enabled.
  3. Click Add and handle confirmation and success popups.
    - expect: Confirmation dialog is accepted.
    - expect: Success dialog is accepted.
    - expect: Stock Items list URL is displayed.
  4. Validate mandatory empty-field submission.
    - expect: Stock item is not created.
    - expect: ERP validation error or confirmation remains absent.
