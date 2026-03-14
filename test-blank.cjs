const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  page.on('console', msg => {
    console.log(`[Browser Console ${msg.type()}]`, msg.text());
  });
  page.on('pageerror', error => {
    console.log(`[Browser PageError]`, error.message);
  });

  await page.goto('http://localhost:8080');
  await page.waitForTimeout(2000);

  const rootHtml = await page.innerHTML('#root');
  console.log('--- Root HTML ---');
  console.log(rootHtml);
  console.log('-----------------');

  await browser.close();
})();
