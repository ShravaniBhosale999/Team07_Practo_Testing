const { HomePage } = require('../PageObjects/HomePage');
const { LoginPage } = require('../PageObjects/LoginPage');
const { DoctorSearchPage } = require('../PageObjects/DoctorSearchPage');

class DoctorSearchActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.homePage = new HomePage(page);
    this.loginPage = new LoginPage(page);
    this.doctorSearchPage = new DoctorSearchPage(page);
  }

  async openFindDoctorsFromHome() {
    await this.homePage.openPractoHome();

    const username = process.env.PRACTO_USERNAME;
    const password = process.env.PRACTO_PASSWORD;
    if (username && password) {
      await this.loginPage.login(username, password);
    }

    await this.homePage.goToFindDoctors();
  }

  async ensureCitySelected(cityInput, cityToSelect = cityInput) {
    const currentCity = await this.doctorSearchPage.getInputValue(this.doctorSearchPage.localityInput);
    if (currentCity.toLowerCase() === cityToSelect.trim().toLowerCase()) {
      return [currentCity];
    }
    return this.selectCityFromSuggestions(cityInput, cityToSelect);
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

  async searchByCityAndSpecialization(
    cityInput,
    specInput,
    expectedCity = cityInput,
    expectedSpec = specInput
  ) {
    await this.selectCityFromSuggestions(cityInput, expectedCity);
    await this.selectSpecializationFromSuggestions(specInput, expectedSpec);
  }

  async searchUsingOthersDropdown(cityInput, specialityLabel) {
    await this.ensureCitySelected(cityInput, cityInput);
    await this.doctorSearchPage.selectFromOthersDropdown(specialityLabel);
  }

  async getPopularQuickLinksForCity(cityInput) {
    await this.ensureCitySelected(cityInput, cityInput);
    return this.doctorSearchPage.getPopularQuickLinkLabels();
  }

  async typeInvalidSpecialization(cityInput, invalidKeyword) {
    await this.ensureCitySelected(cityInput, cityInput);
    await this.doctorSearchPage.enterSpecializationQuery(invalidKeyword, false);
    // Allow debounce window for suggestion network call to settle before checking list absence.
    await this.page.waitForTimeout(1200);
    return this.doctorSearchPage.getSpecializationSuggestionTexts();
  }

  async getSearchResultsSummary() {
    const heading = await this.doctorSearchPage.getResultsHeadingText();
    const cardCount = await this.doctorSearchPage.getDoctorCardCount();
    const activeCity = await this.doctorSearchPage.getInputValue(this.doctorSearchPage.localityInput);
    const activeKeyword = await this.doctorSearchPage.getInputValue(
      this.doctorSearchPage.keywordInput
    );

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
