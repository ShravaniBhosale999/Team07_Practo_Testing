const { BasePage } = require('../BaseLibrary/BasePage');

class LoginPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.loginHeaderLink = page.locator('a:has-text("Login / Signup"):visible').first();
    this.usernameInput = page.locator('#username');
    this.passwordInput = page.locator('#password');
    this.loginSubmitButton = page.locator('#login');
  }

  async login(username, password) {
    await this.clickWhenVisible(this.loginHeaderLink);
    await this.page.waitForURL(/accounts\.practo\.com\/login/, { timeout: 20000 });
    await this.usernameInput.waitFor({ state: 'visible', timeout: 15000 });
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.clickWhenVisible(this.loginSubmitButton);
    await this.page.waitForURL(/^https:\/\/www\.practo\.com\//, { timeout: 30000 });
  }
}

module.exports = { LoginPage };
