@TS_DoctorSearch_03
Feature: Verify search suggestions and supported alternative search entry points (TS_DoctorSearch_03)

  Background:
    Given I open the Practo homepage and navigate to Find Doctors

  @TC_DS01_04 @PopularQuickLink
  Scenario: Validate Popular searches quick links for a selected city
    When I check Popular searches quick links for location "Pune"
    Then "Dentist" should not appear as a top-level Popular searches quick link
    When I click the Popular searches quick link "Dermatologist"
    Then doctor search results for "Dermatologist" in "Pune" should be displayed

  @TC_DS01_05 @Positive @OthersDropdown
  Scenario: Validate doctor search using the Others dropdown
    When I search for "Physiotherapist" in "Pune" using the Others dropdown
    Then doctor search results for "Physiotherapist" in "Pune" should be displayed

  @TC_DS01_06 @Positive @LocationAutoSuggestion
  Scenario: Validate location auto-suggestions and subsequent doctor search
    When I enter partial location "Beng" and verify "Bangalore" appears in suggestions
    And I select location "Bangalore" and search specialization "Dentist"
    Then doctor search results for "Dentist" in "Bangalore" should be displayed

  @TC_DS01_07 @Positive @SpecializationAutoSuggestion
  Scenario: Validate specialization auto-suggestions and subsequent doctor search
    When I select location "Pune"
    And I enter partial specialization "Orth" and verify "Orthopedist" appears in suggestions
    And I select specialization "Orthopedist" from suggestions
    Then doctor search results for "Orthopedist" in "Pune" should be displayed

  @TC_DS01_08 @DataDriven @CaseInsensitive
  Scenario Outline: Validate case-insensitive doctor search across datasets
    When I search using location "<locationInput>" selecting "<expectedCity>" and specialization "<specializationInput>" selecting "<expectedSpecialization>"
    Then the active search criteria should show "<expectedCity>" and "<expectedSpecialization>"
    And doctor search results for "<expectedSpecialization>" in "<expectedCity>" should be displayed

    Examples:
      | locationInput | expectedCity | specializationInput | expectedSpecialization |
      | Pune          | Pune         | Pediatrician        | Pediatrician           |
      | pune          | Pune         | pediatrician        | Pediatrician           |
      | PUNE          | Pune         | PEDIATRICIAN        | Pediatrician           |
      | pUnE          | Pune         | pEdIaTriciaN        | Pediatrician           |

  @TC_DS01_09 @Parameterized @WhitespaceHandling
  Scenario: Validate doctor search with leading and trailing spaces
    When I search using location " Pune " selecting "Pune" and specialization " Dentist " selecting "Dentist"
    Then doctor search results for "Dentist" in "Pune" should be displayed

  @TC_DS01_10 @Positive @MedicalSynonym
  Scenario: Validate doctor search using supported medical synonyms
    When I select location "Pune"
    And I enter partial specialization "Skin doctor" and verify "Skin Doctor" appears in suggestions
    And I select specialization "Skin Doctor" from suggestions
    Then doctor search results for "Dermatologist" in "Pune" should be displayed

  @TC_DS01_NEG @Negative @InvalidSearch
  Scenario: Validate no suggestions are displayed for an invalid specialization query
    When I enter invalid specialization "zzzinvalidspec999" in location "Pune"
    Then no specialization auto-suggestions should be displayed and the user remains on the doctors search page
