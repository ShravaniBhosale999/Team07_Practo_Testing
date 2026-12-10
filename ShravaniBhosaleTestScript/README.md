# Practo Doctor Search Automation (`TS_DoctorSearch_03`)

Automated test suite for **Practo (`https://www.practo.com/`)** covering **Test Scenario `TS_DoctorSearch_03`** ("Verify search suggestions and supported alternative search entry points") using:

- **Playwright** (Browser Automation & TDD Test Runner)
- **Cucumber.js** (BDD Gherkin Feature + Step Definitions)
- **Page Object Model (POM)** (`BaseLibrary`, `CommonMethods`, `TestData`, `PageObjects`, `PageActions`, `TestScripts`)

## Covered Test Cases (`TS_DoctorSearch_03`)

| Test Case ID | Type | Description |
| :--- | :--- | :--- |
| `TC_DS01_04` | Quick Link / Negative Check | Verify `Dentist` is not a direct top-level Popular searches link and click `Dermatologist` quick link |
| `TC_DS01_05` | Positive | Doctor search using the `Others` dropdown (`Pune` + `Physiotherapist`) |
| `TC_DS01_06` | Positive | Location auto-suggestions (`Beng` → `Bangalore`) and search (`Dentist`) |
| `TC_DS01_07` | Positive | Specialization auto-suggestions (`Orth` → `Orthopedist`) in `Pune` |
| `TC_DS01_08` | Data-Driven | Case-insensitive search across `Pune/Pediatrician`, `pune/pediatrician`, `PUNE/PEDIATRICIAN`, `pUnE/pEdIaTriciaN` |
| `TC_DS01_09` | Parameterized | Whitespace-tolerant search with leading/trailing spaces (`" Pune "`, `" Dentist "`) |
| `TC_DS01_10` | Positive | Supported medical synonym search (`"Skin doctor"` → `Skin Doctor` → `Dermatologist`) |
| `TC_DS01_NEG` | Negative | Invalid specialization query returns zero suggestions and stays on `/doctors` |

## Project Structure

- `features/doctorSearch.feature` — Cucumber BDD scenarios & `Scenario Outline` data table
- `features/step_definitions/doctorSearchSteps.js` — Gherkin step bindings
- `features/support/hooks.js` & `world.js` — Playwright browser setup/teardown for Cucumber
- `tests/BaseLibrary/BasePage.js` — Common Playwright helper methods
- `tests/CommonMethods/TestDataLoader.js` — JSON test data loader and string helpers
- `tests/TestData/doctorSearchData.json` — External test dataset for data-driven & parameterized runs
- `tests/PageObjects/HomePage.js` & `DoctorSearchPage.js` — CSS & XPath locators
- `tests/PageActions/DoctorSearchActions.js` — Reusable business action flows
- `tests/TestScripts/doctorSearch.spec.js` — Playwright Test (TDD) suite

## How to Run Locally in VS Code

1. Open the `ShravaniBhosaleTestScript` folder in VS Code Terminal:
   ```bash
   cd ShravaniBhosaleTestScript
   npm install
   ```
2. *(Optional)* Set your Practo login credentials in PowerShell so tests log in first before navigating to Find Doctors:
   ```powershell
   $env:PRACTO_USERNAME="your_email_or_phone"
   $env:PRACTO_PASSWORD="your_password"
   ```
3. Run **TDD (Playwright Test)** suite:
   ```bash
   npm run test:tdd
   ```
3. Run **BDD (Cucumber.js)** suite:
   ```bash
   npm run test:bdd
   ```
4. Run **Both TDD & BDD**:
   ```bash
   npm test
   ```

> **Note:** Google Chrome is used (`channel: 'chrome'`, headed by default) because `practo.com` blocks headless Chromium with a bot challenge page.
