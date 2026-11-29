const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({
    executablePath: '/home/gg_goku/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
    headless: true
  });
  const page = await browser.newPage();
  await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });
  const html = await page.content();
  await page.screenshot({ path: 'screenshot.png', fullPage: true });
  await browser.close();
  console.log(html);
})();
