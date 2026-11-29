const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({
    executablePath: '/home/gg_goku/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
    headless: true
  });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:5176', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'screenshot-preview.png', fullPage: false });
  await browser.close();
  console.log('Preview screenshot saved');
})();
