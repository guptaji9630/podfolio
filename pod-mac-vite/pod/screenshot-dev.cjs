const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({
    executablePath: '/home/gg_goku/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
    headless: true
  });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  
  // Check computed styles
  const styles = await page.evaluate(() => {
    const win = document.querySelector('.window-frame-active');
    const bar = document.querySelector('.title-bar');
    const close = document.querySelector('.traffic-light-close');
    const dock = document.querySelector('.dock-glass');
    const menu = document.querySelector('[role="menubar"]');
    
    return {
      windowFrame: win ? getComputedStyle(win).cssText : 'NOT FOUND',
      titleBar: bar ? getComputedStyle(bar).cssText : 'NOT FOUND',
      closeBtn: close ? getComputedStyle(close).cssText : 'NOT FOUND',
      dock: dock ? getComputedStyle(dock).cssText : 'NOT FOUND',
      menu: menu ? getComputedStyle(menu).cssText : 'NOT FOUND',
    };
  });
  
  console.log('=== WINDOW FRAME ===');
  console.log(styles.windowFrame.substring(0, 2000));
  console.log('\n=== TITLE BAR ===');
  console.log(styles.titleBar.substring(0, 2000));
  console.log('\n=== CLOSE BTN ===');
  console.log(styles.closeBtn.substring(0, 2000));
  console.log('\n=== DOCK ===');
  console.log(styles.dock.substring(0, 2000));
  console.log('\n=== MENU ===');
  console.log(styles.menu.substring(0, 2000));
  
  await browser.close();
})();
