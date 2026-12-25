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
      await page.screenshot({ path: path.join(shots, `${hash.slice(2) || 'home'}-${width}.png`) });
    }
    if (!hash) {
      if ((await page.locator('.hero').evaluate((e) => getComputedStyle(e).backgroundColor)) !== 'rgb(203, 20, 40)') fail('la copertina non è rossa');
      const role = await page.locator('.roles-box h3').innerText();
      await page.getByRole('button', { name: 'Pesca un ruolo' }).click();
      if ((await page.locator('.card').count()) !== 1 || (await page.locator('.roles-box h3').innerText()) === role) fail('pescare un ruolo non funziona');
      // Le tre schede hanno la stessa misura e il disegno della stessa grandezza.
      if (zoom === 1) {
        const sizes = await page.locator('.facts li').evaluateAll((l) => l.map((e) => [e, e.querySelector('svg')].map((x) => { const r = x.getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)}`; }).join(' ')));
        if (new Set(sizes).size !== 1) fail(`schede diverse: ${sizes.join(' | ')}`);
      }
    }
    const found = await page.evaluate(() => {
      const out = [];
      const de = document.documentElement;
      if (de.scrollWidth > innerWidth) out.push(`scorrimento orizzontale ${de.scrollWidth}`);
      for (const e of document.querySelectorAll('a,button')) if (e.getBoundingClientRect().height < 44) out.push(`controllo basso: ${e.textContent}`);
      for (const e of document.querySelectorAll('body *')) {
        const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
        if (e.closest('.sr')) continue;
        if (own && e.tagName !== 'SCRIPT' && parseFloat(getComputedStyle(e).fontSize) < 14) out.push(`testo piccolo: ${e.textContent}`);
        if (own && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push(`testo tagliato: ${e.textContent}`);
      }
      // "Murder" e "Maniac" sono due righe di lettere affiancate, mai una colonna.
      for (const w of document.querySelectorAll('.wordmark .word')) {
        const tops = [...w.children].map((l) => l.getBoundingClientRect());
        if (tops.length < 6 || Math.max(...tops.map((r) => r.left)) - Math.min(...tops.map((r) => r.left)) < w.parentElement.clientWidth * 0.3) out.push('il titolo non è su una riga');
      }
      const primary = [...document.querySelectorAll('a.btn-ink, a.btn-red')].filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
      if (primary.length > 1) out.push('due pulsanti principali visibili');
      return out;
    });
    found.forEach(fail);
    if (reduced && (await page.evaluate(() => document.getAnimations().length))) fail('animazioni attive con riduci movimento');
    await page.evaluate(axe);
    for (const v of await page.evaluate(async () => (await axe.run()).violations.map((x) => `${x.id}: ${x.nodes.map((n) => n.target).join(', ')}`))) fail(`axe ${v}`);
    if (shots && zoom === 1 && !hash) await page.screenshot({ path: path.join(shots, `home-${width}-intera.png`), fullPage: true });
    await page.close();
  };

  await Promise.all([
    check(320), check(390), check(1280),
    check(320, { zoom: 2 }), check(390, { zoom: 2 }),
    check(390, { hash: '#/entra' }), check(320, { hash: '#/entra', zoom: 2 }),
    check(390, { hash: '#/novita' }), check(320, { hash: '#/novita', zoom: 2 }),
  ]);
  // Con le animazioni attive: tutto entra in scena .
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(url);
  // La presentazione avanza da sola, si ferma e si sfoglia.
  await page.locator('.story-box').evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await page.locator('.story-text', { hasText: '2 di 6' }).waitFor({ timeout: 9000 }).catch(() => problems.push('la presentazione non avanza da sola'));
  if (await page.locator('.sticky').count()) problems.push('il pulsante fisso copre la presentazione');
  await page.getByRole('button', { name: 'Ferma', exact: true }).click();
  for (let i = 1; i <= 6; i++) {
    if (i > 2) await page.getByRole('button', { name: 'Avanti', exact: true }).click();
    if (i === 1) await page.getByRole('button', { name: 'Indietro', exact: true }).click(); else if (i === 2) await page.getByRole('button', { name: 'Avanti', exact: true }).click();
    if (shots) { await page.waitForTimeout(4200); await page.locator('.story-box').screenshot({ path: path.join(shots, `scena-${i}.png`) }); }
  }
  if (!(await page.locator('.story-text', { hasText: '6 di 6' }).count())) problems.push('la presentazione non arriva in fondo');
  for (const id of ['.rules ol', '.weapons ul', '.facts ul', '.finale .btn']) {
    await page.locator(id).scrollIntoViewIfNeeded();
    for (const li of await page.locator(`${id} > li`).all()) { await li.scrollIntoViewIfNeeded(); await page.waitForTimeout(80); }
  }
  await page.evaluate(() => scrollTo(0, 1e6));
  await page.waitForTimeout(500);
  const waiting = await page.locator('.wait').count();
  if (waiting) problems.push(`${waiting} elementi non entrano mai in scena`);
  await browser.close();
  await server.close();
  console.log(problems.length ? problems.join('\n') : 'Tutto a posto: 10 controlli superati');
  process.exit(problems.length ? 1 : 0);
})();
