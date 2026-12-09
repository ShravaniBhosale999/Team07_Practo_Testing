const { BasePage } = require('../BaseLibrary/BasePage');

class HomePage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.findDoctorsLink = page
      .locator('xpath=//a[normalize-space()="Find Doctors"]')
      .locator('visible=true')
      .first();
  }

  async openPractoHome() {
    await this.navigateTo('https://www.practo.com/');
  }

  async goToFindDoctors() {
    await this.clickWhenVisible(this.findDoctorsLink);
    await this.page.waitForURL(/\/doctors/, { timeout: 20000 });
  }
}

module.exports = { HomePage };
