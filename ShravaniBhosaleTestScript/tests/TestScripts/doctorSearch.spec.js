const { test, expect } = require('@playwright/test');
const { DoctorSearchActions } = require('../PageActions/DoctorSearchActions');
const { loadDoctorSearchData, escapeRegExp } = require('../CommonMethods/TestDataLoader');

const testData = loadDoctorSearchData();

test.describe('TS_DoctorSearch_03 - Doctor Search Suggestions & Entry Points (TDD)', () => {
  /** @type {DoctorSearchActions} */
  let doctorSearchActions;

  test.beforeEach(async ({ page }) => {
    doctorSearchActions = new DoctorSearchActions(page);
    await doctorSearchActions.openFindDoctorsFromHome();
  });

  test('TC_DS01_04: Popular searches quick links exclude Dentist at top level and navigate via Dermatologist', async () => {
    const { location, missingQuickLink, availableQuickLink } = testData.popularQuickLinkCheck;

    const quickLinks = await doctorSearchActions.getPopularQuickLinksForCity(location);
    const normalizedLinks = quickLinks.map((label) => label.toLowerCase());
    expect(normalizedLinks).not.toContain(missingQuickLink.toLowerCase());

    await doctorSearchActions.doctorSearchPage.clickPopularQuickLink(availableQuickLink);
    const summary = await doctorSearchActions.getSearchResultsSummary();
    expect(summary.heading.toLowerCase()).toContain(location.toLowerCase());
    expect(summary.heading.toLowerCase()).toContain('dermatologist');
    expect(summary.cardCount).toBeGreaterThan(0);
  });

  test('TC_DS01_05 (Positive): Doctor search using the Others dropdown', async () => {
    const { location, specialization } = testData.othersDropdownSearch;

    await doctorSearchActions.searchUsingOthersDropdown(location, specialization);
    const summary = await doctorSearchActions.getSearchResultsSummary();

    expect(summary.heading.toLowerCase()).toContain(location.toLowerCase());
    expect(summary.heading.toLowerCase()).toContain(specialization.toLowerCase());
    expect(summary.cardCount).toBeGreaterThan(0);
  });

  test('TC_DS01_06 (Positive): Location auto-suggestions and subsequent doctor search', async () => {
    const { locationQuery, expectedSuggestion, specialization } = testData.partialLocationSearch;

    const suggestions = await doctorSearchActions.selectCityFromSuggestions(
      locationQuery,
      expectedSuggestion
    );
    expect(
      suggestions.some((text) => new RegExp(escapeRegExp(expectedSuggestion), 'i').test(text))
    ).toBeTruthy();

    await doctorSearchActions.selectSpecializationFromSuggestions(specialization);
    const summary = await doctorSearchActions.getSearchResultsSummary();

    expect(summary.heading.toLowerCase()).toContain(expectedSuggestion.toLowerCase());
    expect(summary.heading.toLowerCase()).toContain(specialization.toLowerCase());
    expect(summary.cardCount).toBeGreaterThan(0);
  });

  test('TC_DS01_07 (Positive): Specialization auto-suggestions and subsequent doctor search', async () => {
    const { location, specializationQuery, expectedSuggestion } = testData.partialSpecializationSearch;

    await doctorSearchActions.selectCityFromSuggestions(location, location);
    const suggestions = await doctorSearchActions.selectSpecializationFromSuggestions(
      specializationQuery,
      expectedSuggestion
    );
    expect(
      suggestions.some((text) => new RegExp(escapeRegExp(expectedSuggestion), 'i').test(text))
    ).toBeTruthy();

    const summary = await doctorSearchActions.getSearchResultsSummary();
    expect(summary.heading.toLowerCase()).toContain(location.toLowerCase());
    expect(summary.heading.toLowerCase()).toContain(expectedSuggestion.toLowerCase());
    expect(summary.cardCount).toBeGreaterThan(0);
  });

  // Data-driven tests iterating over all casing variants from external JSON
  for (const dataset of testData.caseInsensitiveDatasets) {
    test(`TC_DS01_08 (Data-Driven - ${dataset.label}): Case-insensitive doctor search`, async () => {
      await doctorSearchActions.searchByCityAndSpecialization(
        dataset.location,
        dataset.specialization,
        dataset.expectedCity,
        dataset.expectedSpecialization
      );

      const summary = await doctorSearchActions.getSearchResultsSummary();
      expect(summary.activeCity).toBe(dataset.expectedCity);
      expect(summary.activeKeyword).toBe(dataset.expectedSpecialization);
      expect(summary.heading.toLowerCase()).toContain(dataset.expectedCity.toLowerCase());
      expect(summary.heading.toLowerCase()).toContain(
        dataset.expectedSpecialization.toLowerCase()
      );
      expect(summary.cardCount).toBeGreaterThan(0);
    });
  }

  test('TC_DS01_09 (Parameterized): Doctor search with leading and trailing spaces', async () => {
    const {
      locationWithSpaces,
      expectedCity,
      specializationWithSpaces,
      expectedSpecialization,
    } = testData.whitespaceSearch;

    await doctorSearchActions.searchByCityAndSpecialization(
      locationWithSpaces,
      specializationWithSpaces,
      expectedCity,
      expectedSpecialization
    );

    const summary = await doctorSearchActions.getSearchResultsSummary();
    expect(summary.heading.toLowerCase()).toContain(expectedCity.toLowerCase());
    expect(summary.heading.toLowerCase()).toContain(expectedSpecialization.toLowerCase());
    expect(summary.cardCount).toBeGreaterThan(0);
  });

  test('TC_DS01_10 (Positive): Doctor search using supported medical synonyms', async () => {
    const { location, synonymQuery, expectedSuggestion, expectedResultKeyword } =
      testData.synonymSearch;

    await doctorSearchActions.selectCityFromSuggestions(location, location);
    const suggestions = await doctorSearchActions.selectSpecializationFromSuggestions(
      synonymQuery,
      expectedSuggestion
    );
    expect(
      suggestions.some((text) => new RegExp(escapeRegExp(expectedSuggestion), 'i').test(text))
    ).toBeTruthy();

    const summary = await doctorSearchActions.getSearchResultsSummary();
    expect(summary.heading.toLowerCase()).toContain(location.toLowerCase());
    expect(summary.heading.toLowerCase()).toContain(expectedResultKeyword.toLowerCase());
    expect(summary.cardCount).toBeGreaterThan(0);
  });

  test('TC_DS01_NEG (Negative): Invalid specialization query shows no suggestions', async ({ page }) => {
    const { location, invalidSpecialization } = testData.negativeInvalidSearch;

    const suggestions = await doctorSearchActions.typeInvalidSpecialization(
      location,
      invalidSpecialization
    );
    expect(suggestions).toEqual([]);
    expect(page.url()).toContain('/doctors');
  });
});
