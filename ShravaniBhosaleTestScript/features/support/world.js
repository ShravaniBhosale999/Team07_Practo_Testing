const { setWorldConstructor, World } = require('@cucumber/cucumber');

class PractoWorld extends World {
  constructor(options) {
    super(options);
    this.browser = null;
    this.context = null;
    this.page = null;
    this.doctorSearchActions = null;
    this.latestSuggestions = [];
    this.popularQuickLinks = [];
  }
}

setWorldConstructor(PractoWorld);
