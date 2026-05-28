const path = require('node:path');
const { chromium } = require('playwright');
const { server } = require('../server');

async function main() {
  await new Promise((resolve) => {
    server.listen(8080, resolve);
  });

  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1200 } });

  await page.goto('http://127.0.0.1:8080', { waitUntil: 'networkidle' });
  await page.fill('#income', '75000');
  await page.selectOption('#status', 'single');
  await page.fill('#deductions', '13000');
  await page.fill('#credits', '500');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(__dirname, '..', '10-final-output.png'), fullPage: true });

  await browser.close();

  await new Promise((resolve) => server.close(resolve));
}

main().catch(async (error) => {
  console.error(error);
  await new Promise((resolve) => server.close(resolve));
  process.exit(1);
});
