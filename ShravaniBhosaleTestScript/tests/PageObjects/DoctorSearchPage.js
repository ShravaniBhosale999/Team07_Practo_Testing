const { BasePage } = require('../BaseLibrary/BasePage');
const { escapeRegExp } = require('../CommonMethods/TestDataLoader');

class DoctorSearchPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.localityInput = page.locator('input[data-qa-id="omni-searchbox-locality"]');
    this.localityClearButton = page.locator('.c-omni__wrapper--locality span.c-omni-clear');
    this.localitySuggestionsList = page.locator(
      '.c-omni__wrapper--locality div[data-qa-id="omni-suggestions-list"]'
    );
    this.localitySuggestionTitles = page.locator(
      'xpath=//div[contains(@class,"c-omni__wrapper--locality")]//div[@data-qa-id="omni-suggestions-list"]//div[@data-qa-id="omni-suggestion-main"]'
    );

    this.keywordInput = page.locator('input[data-qa-id="omni-searchbox-keyword"]');
    this.keywordClearButton = page.locator('.c-omni__wrapper--keyword span.c-omni-clear');
    this.keywordSuggestionsList = page.locator(
      '.c-omni__wrapper--keyword div[data-qa-id="omni-suggestions-list"]'
    );
    this.keywordSuggestionTitles = page.locator(
      'xpath=//div[contains(@class,"c-omni__wrapper--keyword")]//div[@data-qa-id="omni-suggestions-list"]//div[@data-qa-id="omni-suggestion-main"]'
    );

    this.popularSearchesSection = page.locator('span[data-qa-id="popular-searches"]');
    this.popularSearchLinks = page.locator('a[data-qa-id="popular-search-item"]');
    this.othersDropdownTrigger = page.locator('span[data-qa-id="others-speciality"]');
    this.othersDropdownContainer = page.locator('div[data-qa-id="other-speciality-container"]');
    this.othersSpecialityLinks = page.locator(
      'xpath=//div[@data-qa-id="other-speciality-container"]//a[@data-qa-id="speciality-item"]'
    );

    this.resultsHeading = page.locator('h1').first();
    this.doctorCards = page.locator('[data-qa-id="doctor_card"]');
  }

  async enterLocationQuery(locationText) {
    await this.clearAndType(this.localityInput, this.localityClearButton, locationText);
    await this.localitySuggestionsList.waitFor({ state: 'visible', timeout: 10000 });
  }

  async getLocationSuggestionTexts() {
    await this.localitySuggestionsList.waitFor({ state: 'visible', timeout: 10000 });
    return (await this.localitySuggestionTitles.allTextContents()).map((text) => text.trim());
  }

  async selectLocationSuggestion(expectedCity) {
    const cityMatcher = new RegExp(`^${escapeRegExp(expectedCity.trim())}$`, 'i');
    const exactMatch = this.localitySuggestionTitles.filter({ hasText: cityMatcher }).first();
    await this.clickWhenVisible(exactMatch);
  }

  async enterSpecializationQuery(specializationText, waitForSuggestions = true) {
    await this.clearAndType(this.keywordInput, this.keywordClearButton, specializationText);
    if (waitForSuggestions) {
      await this.keywordSuggestionsList.waitFor({ state: 'visible', timeout: 10000 });
    }
  }

  async getSpecializationSuggestionTexts() {
    if (!(await this.keywordSuggestionsList.isVisible().catch(() => false))) {
      return [];
    }
    return (await this.keywordSuggestionTitles.allTextContents()).map((text) => text.trim());
  }

  async selectSpecializationSuggestion(expectedSpecialization) {
    const specMatcher = new RegExp(`^${escapeRegExp(expectedSpecialization.trim())}$`, 'i');
    const exactMatch = this.keywordSuggestionTitles.filter({ hasText: specMatcher }).first();
    await this.clickWhenVisible(exactMatch);
    await this.resultsHeading.waitFor({ state: 'visible', timeout: 20000 });
  }

  async getPopularQuickLinkLabels() {
    await this.popularSearchesSection.waitFor({ state: 'visible', timeout: 10000 });
    return (await this.popularSearchLinks.allTextContents()).map((label) => label.trim());
  }

  async clickPopularQuickLink(linkLabel) {
    const quickLink = this.popularSearchLinks
      .filter({ hasText: new RegExp(`^${escapeRegExp(linkLabel.trim())}$`, 'i') })
      .first();
    await this.clickWhenVisible(quickLink);
    await this.resultsHeading.waitFor({ state: 'visible', timeout: 20000 });
  }

  async openOthersDropdown() {
    await this.clickWhenVisible(this.othersDropdownTrigger);
    await this.othersDropdownContainer.waitFor({ state: 'visible', timeout: 10000 });
  }

  async selectFromOthersDropdown(specialityLabel) {
    await this.openOthersDropdown();
    const targetOption = this.othersSpecialityLinks
      .filter({ hasText: new RegExp(`^${escapeRegExp(specialityLabel.trim())}$`, 'i') })
      .first();
    await this.clickWhenVisible(targetOption);
    await this.resultsHeading.waitFor({ state: 'visible', timeout: 20000 });
  }

  async getResultsHeadingText() {
    await this.resultsHeading.waitFor({ state: 'visible', timeout: 15000 });
    return (await this.resultsHeading.textContent())?.trim() ?? '';
  }

  async getDoctorCardCount() {
    await this.doctorCards.first().waitFor({ state: 'visible', timeout: 15000 });
    return this.doctorCards.count();
  }
}

module.exports = { DoctorSearchPage };
