const { Before, After, Status, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium } = require('@playwright/test');
const { DoctorSearchActions } = require('../../tests/PageActions/DoctorSearchActions');

setDefaultTimeout(60 * 1000);

Before(async function () {
  // Practo serves a bot challenge to headless Chromium; default to headed Chrome locally.
  const headless = process.env.HEADLESS === 'true';
  this.browser = await chromium.launch({ headless, channel: 'chrome' });
  this.context = await this.browser.newContext({
    viewport: { width: 1366, height: 768 },
  });
  this.page = await this.context.newPage();
  this.doctorSearchActions = new DoctorSearchActions(this.page);
});

After(async function (scenario) {
  if (scenario.result?.status === Status.FAILED && this.page) {
    const screenshot = await this.page.screenshot({ fullPage: true });
    await this.attach(screenshot, 'image/png');
  }
  await this.browser?.close();
});
