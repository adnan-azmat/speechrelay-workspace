const path = require('node:path');
const { chromium, expect } = require(path.resolve(__dirname, '../../../../speechrelay-play/node_modules/@playwright/test'));
(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => {
      window.realPlay = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        return new Promise((resolve, reject) => { window.rejectPending = reject; });
      };
    });
    await page.goto('http://127.0.0.1:3250/demo-preview');
    const figure = page.locator('#clean figure');
    await figure.getByRole('button', { name: 'Turn sound on', exact: true }).click();
    await expect(figure.getByRole('status')).toHaveText('Loading audio…');
    const before = await figure.locator('[data-visible=true]').count();
    await page.waitForTimeout(350);
    expect(await figure.locator('[data-visible=true]').count()).toBe(before);
    await figure.getByRole('button', { name: 'Mute example', exact: true }).click();
    await page.evaluate(() => window.rejectPending(new DOMException('Canceled', 'AbortError')));
    await expect(figure.getByRole('status')).toHaveCount(0);
    expect(await figure.locator('audio').evaluate(a => a.muted && a.paused)).toBe(true);
    await page.evaluate(() => { HTMLMediaElement.prototype.play = window.realPlay; });
    await figure.getByRole('button', { name: 'Turn sound on', exact: true }).click();
    await expect.poll(() => figure.locator('audio').evaluate(a => !a.paused && !a.muted)).toBe(true);
    await page.close();
    const broken = await browser.newPage();
    await broken.route('**/audio/*.mp3', route => route.fulfill({ status: 404, body: '' }));
    await broken.goto('http://127.0.0.1:3250/demo-preview');
    const retry = broken.locator('#clean figure');
    await retry.getByRole('button', { name: 'Turn sound on', exact: true }).click();
    await expect(retry.getByRole('status')).toHaveText('Audio couldn’t play. Try sound again.');
    await broken.unroute('**/audio/*.mp3');
    await retry.getByRole('button', { name: 'Turn sound on', exact: true }).click();
    await expect.poll(() => retry.locator('audio').evaluate(a => !a.paused && !a.muted && a.currentTime > 0.1)).toBe(true);
    await broken.close();
    console.log('PASS: delayed play keeps words on media time; mute cancels pending errors; retry succeeds; missing media recovers after retry. Controlled browser failure fixtures, not live network outages.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
