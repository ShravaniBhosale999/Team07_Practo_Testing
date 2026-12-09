const { HomePage } = require('../PageObjects/HomePage');
const { DoctorSearchPage } = require('../PageObjects/DoctorSearchPage');

class DoctorSearchActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.homePage = new HomePage(page);
    this.doctorSearchPage = new DoctorSearchPage(page);
  }

  async openFindDoctorsFromHome() {
    await this.homePage.openPractoHome();
    await this.homePage.goToFindDoctors();
  }

  async selectCityFromSuggestions(cityInput, cityToSelect = cityInput) {
    await this.doctorSearchPage.enterLocationQuery(cityInput);
    const suggestions = await this.doctorSearchPage.getLocationSuggestionTexts();
    await this.doctorSearchPage.selectLocationSuggestion(cityToSelect);
    return suggestions;
  }

  async selectSpecializationFromSuggestions(specInput, specToSelect = specInput) {
    await this.doctorSearchPage.enterSpecializationQuery(specInput, true);
    const suggestions = await this.doctorSearchPage.getSpecializationSuggestionTexts();
    await this.doctorSearchPage.selectSpecializationSuggestion(specToSelect);
    return suggestions;
  }

  async searchByCityAndSpecialization(cityInput, specInput, expectedCity = cityInput, expectedSpec = specInput) {
    await this.selectCityFromSuggestions(cityInput, expectedCity);
    await this.selectSpecializationFromSuggestions(specInput, expectedSpec);
  }

  async searchUsingOthersDropdown(cityInput, specialityLabel) {
    await this.selectCityFromSuggestions(cityInput, cityInput);
    await this.doctorSearchPage.selectFromOthersDropdown(specialityLabel);
  }

  async getPopularQuickLinksForCity(cityInput) {
    await this.selectCityFromSuggestions(cityInput, cityInput);
    return this.doctorSearchPage.getPopularQuickLinkLabels();
  }

  async typeInvalidSpecialization(cityInput, invalidKeyword) {
    await this.selectCityFromSuggestions(cityInput, cityInput);
    await this.doctorSearchPage.enterSpecializationQuery(invalidKeyword, false);
    // Allow debounce window for suggestion network call to settle before checking list absence.
    await this.page.waitForTimeout(1200);
    return this.doctorSearchPage.getSpecializationSuggestionTexts();
  }

  async getSearchResultsSummary() {
    const heading = await this.doctorSearchPage.getResultsHeadingText();
    const cardCount = await this.doctorSearchPage.getDoctorCardCount();
    const activeCity = await this.doctorSearchPage.getInputValue(this.doctorSearchPage.localityInput);
    const activeKeyword = await this.doctorSearchPage.getInputValue(this.doctorSearchPage.keywordInput);

    return {
      url: this.page.url(),
      heading,
      cardCount,
      activeCity,
      activeKeyword,
    };
  }
}

module.exports = { DoctorSearchActions };
