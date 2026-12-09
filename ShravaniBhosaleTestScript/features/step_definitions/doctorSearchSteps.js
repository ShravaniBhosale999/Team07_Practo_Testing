const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { escapeRegExp } = require('../../tests/CommonMethods/TestDataLoader');

Given('I open the Practo homepage and navigate to Find Doctors', async function () {
  await this.doctorSearchActions.openFindDoctorsFromHome();
});

When('I check Popular searches quick links for location {string}', async function (city) {
  this.popularQuickLinks = await this.doctorSearchActions.getPopularQuickLinksForCity(city);
});

Then('{string} should not appear as a top-level Popular searches quick link', function (missingLink) {
  const normalizedLinks = this.popularQuickLinks.map((label) => label.toLowerCase());
  expect(normalizedLinks).not.toContain(missingLink.toLowerCase());
});

When('I click the Popular searches quick link {string}', async function (quickLinkLabel) {
  await this.doctorSearchActions.doctorSearchPage.clickPopularQuickLink(quickLinkLabel);
});

When(
  'I search for {string} in {string} using the Others dropdown',
  async function (specialityLabel, city) {
    await this.doctorSearchActions.searchUsingOthersDropdown(city, specialityLabel);
  }
);

When(
  'I enter partial location {string} and verify {string} appears in suggestions',
  async function (partialCity, expectedCity) {
    await this.doctorSearchActions.doctorSearchPage.enterLocationQuery(partialCity);
    this.latestSuggestions =
      await this.doctorSearchActions.doctorSearchPage.getLocationSuggestionTexts();
    const hasExpectedCity = this.latestSuggestions.some((suggestion) =>
      new RegExp(escapeRegExp(expectedCity), 'i').test(suggestion)
    );
    expect(hasExpectedCity).toBeTruthy();
  }
);

When(
  'I select location {string} and search specialization {string}',
  async function (city, specialization) {
    await this.doctorSearchActions.doctorSearchPage.selectLocationSuggestion(city);
    await this.doctorSearchActions.selectSpecializationFromSuggestions(specialization);
  }
);

When('I select location {string}', async function (city) {
  await this.doctorSearchActions.selectCityFromSuggestions(city, city);
});

When(
  'I enter partial specialization {string} and verify {string} appears in suggestions',
  async function (partialSpec, expectedSuggestion) {
    await this.doctorSearchActions.doctorSearchPage.enterSpecializationQuery(partialSpec, true);
    this.latestSuggestions =
      await this.doctorSearchActions.doctorSearchPage.getSpecializationSuggestionTexts();
    const hasExpectedSpec = this.latestSuggestions.some((suggestion) =>
      new RegExp(escapeRegExp(expectedSuggestion), 'i').test(suggestion)
    );
    expect(hasExpectedSpec).toBeTruthy();
  }
);

When('I select specialization {string} from suggestions', async function (specialization) {
  await this.doctorSearchActions.doctorSearchPage.selectSpecializationSuggestion(specialization);
});

When(
  'I search using location {string} selecting {string} and specialization {string} selecting {string}',
  async function (locationInput, expectedCity, specializationInput, expectedSpecialization) {
    await this.doctorSearchActions.searchByCityAndSpecialization(
      locationInput,
      specializationInput,
      expectedCity,
      expectedSpecialization
    );
  }
);

Then(
  'the active search criteria should show {string} and {string}',
  async function (expectedCity, expectedSpecialization) {
    const summary = await this.doctorSearchActions.getSearchResultsSummary();
    expect(summary.activeCity.toLowerCase()).toBe(expectedCity.toLowerCase());
    expect(summary.activeKeyword.toLowerCase()).toBe(expectedSpecialization.toLowerCase());
  }
);

Then(
  'doctor search results for {string} in {string} should be displayed',
  async function (expectedSpecialization, expectedCity) {
    const summary = await this.doctorSearchActions.getSearchResultsSummary();
    expect(summary.heading.toLowerCase()).toContain(expectedCity.toLowerCase());
    expect(summary.heading.toLowerCase()).toContain(
      expectedSpecialization.toLowerCase().slice(0, 6)
    );
    expect(summary.cardCount).toBeGreaterThan(0);
  }
);

When(
  'I enter invalid specialization {string} in location {string}',
  async function (invalidQuery, city) {
    this.latestSuggestions = await this.doctorSearchActions.typeInvalidSpecialization(
      city,
      invalidQuery
    );
  }
);

Then(
  'no specialization auto-suggestions should be displayed and the user remains on the doctors search page',
  function () {
    expect(this.latestSuggestions).toEqual([]);
    expect(this.page.url()).toContain('/doctors');
  }
);
