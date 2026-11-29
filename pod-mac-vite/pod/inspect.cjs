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
  
  const html = await page.content();
  
  // Find window-frame
  const idx = html.indexOf('window-frame');
  if (idx > -1) {
    console.log('Found window-frame at', idx);
    console.log(html.substring(idx, idx + 800));
  }
  
  // Find title-bar
  const idx2 = html.indexOf('title-bar');
  if (idx2 > -1) {
    console.log('\nFound title-bar at', idx2);
    console.log(html.substring(idx2, idx2 + 800));
  }
  
  // Find traffic-light
  const idx3 = html.indexOf('traffic-light');
  if (idx3 > -1) {
    console.log('\nFound traffic-light at', idx3);
    console.log(html.substring(idx3, idx3 + 800));
  }
  
  // Find dock
  const idx4 = html.indexOf('dock-glass');
  if (idx4 > -1) {
    console.log('\nFound dock-glass at', idx4);
    console.log(html.substring(idx4, idx4 + 800));
  }
  
  // Find menu
  const idx5 = html.indexOf('menubar');
  if (idx5 > -1) {
    console.log('\nFound menubar at', idx5);
    console.log(html.substring(idx5, idx5 + 800));
  }
  
  await browser.close();
})();
