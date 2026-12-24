// Controlla la home costruita in un browser vero. Uso: npm run build && node scripts/check-home.cjs [cartella-immagini]
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const shots = process.argv[2];
const problems = [];

(async () => {
  const { preview } = await import('vite');
  const server = await preview({ root, preview: { port: 4179 }, logLevel: 'error' });
  const url = server.resolvedUrls.local[0];
  const browser = await chromium.launch();

  const check = async (width, { zoom = 1, reduced = true, hash = '' } = {}) => {
    const label = `${width}px${zoom > 1 ? ' testo 200%' : ''} ${hash || 'home'}`;
    const fail = (m) => problems.push(`${label}: ${m}`);
    const page = await browser.newPage({ viewport: { width, height: 844 }, deviceScaleFactor: 2, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    page.on('console', (m) => m.type() === 'error' && fail(m.text()));
    page.on('pageerror', (e) => fail(e.message));
    await page.goto(url + hash);
    if (zoom > 1) await page.addStyleTag({ content: `html{font-size:${zoom * 100}%}` });
    await page.evaluate(() => document.fonts.ready);
    if (shots && zoom === 1) {
      if (!reduced) await page.waitForTimeout(1200);
      await page.screenshot({ path: path.join(shots, `${hash ? 'entra' : 'home'}-${width}.png`) });
    }
    if (!hash) {
      await page.getByRole('button', { name: /tocca per aprire/i }).click();
      for (const b of await page.locator('.role button').all()) await b.click();
    }
    const found = await page.evaluate(() => {
      const out = [];
      const de = document.documentElement;
      if (de.scrollWidth > innerWidth) out.push(`scorrimento orizzontale ${de.scrollWidth}`);
      for (const e of document.querySelectorAll('a,button')) if (e.getBoundingClientRect().height < 44) out.push(`controllo basso: ${e.textContent}`);
      for (const e of document.querySelectorAll('body *')) {
        const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
        if (own && e.tagName !== 'SCRIPT' && parseFloat(getComputedStyle(e).fontSize) < 14) out.push(`testo piccolo: ${e.textContent}`);
        if (own && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push(`testo tagliato: ${e.textContent}`);
      }
      const sheet = document.querySelector('.sheet');
      if (sheet && sheet.scrollHeight > sheet.clientHeight + 1) out.push('il ruolo esce dal fascicolo');
      const primary = [...document.querySelectorAll('.btn-primary')].filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
      if (primary.length > 1) out.push('due pulsanti principali visibili');
      return out;
    });
    found.forEach(fail);
    if (reduced && (await page.evaluate(() => document.getAnimations().length))) fail('animazioni attive con riduci movimento');
    await page.evaluate(axe);
    for (const v of await page.evaluate(async () => (await axe.run()).violations.map((x) => `${x.id}: ${x.nodes.map((n) => n.target).join(', ')}`))) fail(`axe ${v}`);
    if (shots && zoom === 1 && !hash) await page.screenshot({ path: path.join(shots, `home-${width}-aperta.png`), fullPage: true });
    await page.close();
  };

  await Promise.all([
    check(320), check(390), check(1280),
    check(320, { zoom: 2 }), check(390, { zoom: 2 }),
    check(390, { hash: '#/entra' }), check(320, { hash: '#/entra', zoom: 2 }),
  ]);
  await browser.close();
  await server.close();
  console.log(problems.length ? problems.join('\n') : 'Tutto a posto: 7 controlli superati');
  process.exit(problems.length ? 1 : 0);
})();
