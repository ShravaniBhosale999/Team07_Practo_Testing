const { When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

When('I navigate to {string}', async function (targetUrl) {
  this.navigationResponse = await this.page.goto(targetUrl, {
    waitUntil: 'domcontentloaded',
  });
});

Then(
  'the browser should hit {string} with a successful response',
  async function (expectedHost) {
    expect(this.navigationResponse).not.toBeNull();
    expect(this.navigationResponse.ok()).toBeTruthy();
    expect(this.page.url()).toContain(expectedHost);
    await expect(this.page).toHaveTitle(/.+/);
  }
);
