class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  async navigateTo(targetUrl) {
    await this.page.goto(targetUrl, {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
  }

  async clickWhenVisible(locator) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.click();
  }

  async clearAndType(inputLocator, clearLocator, text) {
    await inputLocator.waitFor({ state: 'visible', timeout: 15000 });
    await inputLocator.click();
    if (await clearLocator.isVisible().catch(() => false)) {
      await clearLocator.click();
    } else {
      await inputLocator.fill('');
    }
    await inputLocator.pressSequentially(text, { delay: 35 });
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
