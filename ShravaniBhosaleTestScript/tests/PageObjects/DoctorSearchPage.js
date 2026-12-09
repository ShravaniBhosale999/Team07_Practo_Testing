const { BasePage } = require('../BaseLibrary/BasePage');
const { escapeRegExp } = require('../CommonMethods/TestDataLoader');

class DoctorSearchPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.localityInput = page.locator('input[data-qa-id="omni-searchbox-locality"]');
    this.localitySuggestionsList = page.locator(
      '.c-omni__wrapper--locality div[data-qa-id="omni-suggestions-list"]'
    );
    this.localitySuggestionTitles = page.locator(
      'xpath=//div[contains(@class,"c-omni__wrapper--locality")]//div[@data-qa-id="omni-suggestions-list"]//div[@data-qa-id="omni-suggestion-main"]'
    );

    this.keywordInput = page.locator('input[data-qa-id="omni-searchbox-keyword"]');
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

  async waitForAutocompleteOrThrow(queryText, triggerAction) {
    const responsePromise = this.page
      .waitForResponse(
        (res) => res.url().includes('/cerebro/v3/autocomplete'),
        { timeout: 10000 }
      )
      .catch(() => null);

    await triggerAction();
    const autocompleteResponse = await responsePromise;
    if (autocompleteResponse && autocompleteResponse.status() === 403) {
      throw new Error(
        `Practo autocomplete API returned HTTP 403 for "${queryText}" (blocked by Practo anti-bot WAF).`
      );
    }
  }

  async enterLocationQuery(locationText) {
    await this.waitForAutocompleteOrThrow(locationText, () =>
      this.clearAndType(this.localityInput, locationText)
    );
    await this.localitySuggestionsList.waitFor({ state: 'visible', timeout: 10000 });
  }

  async getLocationSuggestionTexts() {
    await this.localitySuggestionsList.waitFor({ state: 'visible', timeout: 10000 });
    return (await this.localitySuggestionTitles.allTextContents()).map((text) => text.trim());
  }

  async selectLocationSuggestion(expectedCity) {
    const trimmedCity = expectedCity.trim();
    const cityPattern = /^(bangalore|bengaluru)$/i.test(trimmedCity)
      ? /^(Bangalore|Bengaluru)$/i
      : new RegExp(`^${escapeRegExp(trimmedCity)}$`, 'i');

    const exactMatch = this.localitySuggestionTitles.filter({ hasText: cityPattern }).first();
    if (await exactMatch.isVisible().catch(() => false)) {
      await exactMatch.click();
      return;
    }

    const partialMatch = this.localitySuggestionTitles
      .filter({ hasText: new RegExp(escapeRegExp(trimmedCity), 'i') })
      .first();
    await this.clickWhenVisible(partialMatch);
  }

  async enterSpecializationQuery(specializationText, waitForSuggestions = true) {
    await this.waitForAutocompleteOrThrow(specializationText, () =>
      this.clearAndType(this.keywordInput, specializationText)
    );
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

  async waitForResultsPage() {
    // Wait until Practo leaves the /doctors landing page so h1 does not resolve on the old banner.
    await this.page.waitForURL((url) => !url.pathname.endsWith('/doctors'), { timeout: 20000 });
    await this.page.waitForLoadState('domcontentloaded');
    const title = await this.page.title();
    if (/Access Denied|Challenge Validation/i.test(title)) {
      throw new Error(
        `Practo blocked results page "${this.page.url()}" with "${title}".`
      );
    }
    await this.resultsHeading.waitFor({ state: 'visible', timeout: 15000 });
  }

  async selectSpecializationSuggestion(expectedSpecialization) {
    const specMatcher = new RegExp(`^${escapeRegExp(expectedSpecialization.trim())}$`, 'i');
    const exactMatch = this.keywordSuggestionTitles.filter({ hasText: specMatcher }).first();
    await this.clickWhenVisible(exactMatch);
    await this.waitForResultsPage();
  }

  async dismissSearchSuggestions() {
    await this.resultsHeading.click({ position: { x: 10, y: 10 } });
    const suggestionsOverlay = this.page.locator('div[data-qa-id="omni-suggestions-list"]').first();
    await suggestionsOverlay.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
  }

  async scrollToCenterAndClick(locator) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await locator.click();
  }

  async getPopularQuickLinkLabels() {
    await this.dismissSearchSuggestions();
    await this.popularSearchesSection.waitFor({ state: 'visible', timeout: 10000 });
    return (await this.popularSearchLinks.allTextContents()).map((label) => label.trim());
  }

  async clickPopularQuickLink(linkLabel) {
    await this.dismissSearchSuggestions();
    const quickLink = this.popularSearchLinks
      .filter({ hasText: new RegExp(`^${escapeRegExp(linkLabel.trim())}$`, 'i') })
      .first();
    await this.scrollToCenterAndClick(quickLink);
    await this.waitForResultsPage();
  }

  async openOthersDropdown() {
    await this.dismissSearchSuggestions();
    await this.scrollToCenterAndClick(this.othersDropdownTrigger);
    await this.othersDropdownContainer.waitFor({ state: 'visible', timeout: 10000 });
  }

  async selectFromOthersDropdown(specialityLabel) {
    await this.openOthersDropdown();
    const targetOption = this.othersSpecialityLinks
      .filter({ hasText: new RegExp(`^${escapeRegExp(specialityLabel.trim())}$`, 'i') })
      .first();
    await this.scrollToCenterAndClick(targetOption);
    await this.waitForResultsPage();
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
