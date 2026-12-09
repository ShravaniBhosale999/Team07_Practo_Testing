class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  async navigateTo(targetUrl) {
    await this.page.goto(targetUrl, {
      waitUntil: 'load',
      timeout: 30000,
    });
  }

  async clickWhenVisible(locator) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.click();
  }

  async clearAndType(inputLocator, text) {
    await inputLocator.waitFor({ state: 'visible', timeout: 15000 });
    await inputLocator.click();
    await inputLocator.fill('');
    await inputLocator.pressSequentially(text, { delay: 40 });
  }

  async getTrimmedText(locator) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    return (await locator.textContent())?.trim() ?? '';
  }

  async getInputValue(inputLocator) {
    await inputLocator.waitFor({ state: 'visible', timeout: 15000 });
    return (await inputLocator.inputValue()).trim();
  }
}

module.exports = { BasePage };
