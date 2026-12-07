const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests', workers: 1,
  use: { baseURL: 'http://127.0.0.1:4179' },
  webServer: { command: 'python3 -m http.server 4179 --bind 127.0.0.1', port: 4179 }
});
