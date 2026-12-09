Feature: Practo Website Launch

  Scenario: Verify Practo homepage loads in the browser
    When I navigate to "https://www.practo.com/"
    Then the browser should hit "practo.com" with a successful response
