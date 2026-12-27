// Sfoglia la presentazione su TV, computer e telefono. Uso: node scripts/check-deck.cjs [cartella-immagini]
const { chromium } = require('playwright');
const { mkdtempSync, readFileSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const shots = process.argv[2];
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const FORMATS = [[1280, 720], [1920, 1080], [3840, 2160], [844, 390], [390, 844], [320, 700, 2]];

(async () => {
  const demo = path.join(mkdtempSync(path.join(os.tmpdir(), 'mm-')), 'demo.html');
  await require('./build-demo.cjs')(demo);
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const problems = new Set();
  let pages = 0;
  const visit = async ([width, height, zoom]) => {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    const fail = (m) => problems.add(`${width}x${height}: ${m}`);
    page.setDefaultTimeout(8000);
    page.on('pageerror', (e) => fail(`errore ${e.message}`));
    await page.goto(`file://${demo}#/video`);
    await page.locator('.reel.is-deck').click();
    if (zoom) await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
    await page.evaluate(axe);
    const next = page.getByRole('button', { name: 'Pagina successiva' });
    for (let n = 1; ; n++) {
      pages++;
      const out = await page.evaluate(async (wide) => {
        const out = [], deck = document.querySelector('.deck');
        const title = deck.querySelector('h2').textContent;
        if (deck.scrollWidth > deck.clientWidth) out.push(`${title}: scorre di lato`);
        if (wide && deck.scrollHeight > deck.clientHeight + 1) out.push(`${title}: non ci sta, ${deck.scrollHeight} su ${deck.clientHeight}`);
        for (const e of deck.querySelectorAll('h2, h3, p, li, button, .deck-count')) {
          if (!e.getClientRects().length || e.closest('.tale-set, [aria-hidden]')) continue;
          if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' && !getComputedStyle(e).clipPath.includes('inset')) out.push(`${title}: tagliato "${e.textContent.slice(0, 24)}"`);
          if (e.textContent.trim() && !e.children.length && parseFloat(getComputedStyle(e).fontSize) < 13) out.push(`${title}: piccolo "${e.textContent.slice(0, 24)}" ${getComputedStyle(e).fontSize}`);
        }
        const res = await axe.run(deck, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] });
        return out.concat(res.violations.map((v) => `${title}: axe ${v.id} ${v.nodes.slice(0, 2).map((x) => x.target).join(', ')}`));
      }, width > height && height > 480);
      out.forEach(fail);
      if (shots) await page.screenshot({ path: path.join(shots, `deck-${width}-${String(n).padStart(2, '0')}.png`) });
      if (await next.isDisabled()) break;
      await next.click();
    }
    // Tasti, capitoli, chiusura.
    await page.keyboard.press('ArrowLeft');
    await page.getByRole('button').and(page.getByLabel('Vai al capitolo')).click(); await page.locator('.choice').getByRole('button', { name: 'Il Tribunale' }).click();
    if ((await page.locator('.deck h2').innerText()) !== 'Si va in Tribunale') fail('i capitoli non funzionano');
    await page.keyboard.press('Escape');
    if (await page.locator('.deck').count()) fail('non si chiude');
    await page.close();
  };
  const moving = async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.setDefaultTimeout(8000);
    await page.goto(`file://${demo}#/video`);
    await page.locator('.reel.is-deck').click();
    await page.getByRole('button', { name: 'Ferma lo scorrimento' }).click(); await page.locator('.deck').focus();
    await page.keyboard.press(' ');
    if (!(await page.locator('.deck-count').innerText()).startsWith('2 ')) problems.add('la barra spaziatrice non va avanti');
    await page.getByRole('button', { name: 'Schermo intero' }).click();
    await page.waitForTimeout(700);
    if (!(await page.evaluate(() => !!document.fullscreenElement && !!document.elementFromPoint(300, 300).closest('.deck')))) problems.add('a schermo intero la presentazione sparisce');
    if (shots) await page.screenshot({ path: path.join(shots, 'deck-intero.png') });
    await page.getByRole('button', { name: 'Pagina precedente' }).click();
    await page.getByRole('button', { name: 'Vai avanti da sola' }).click();
    await page.waitForFunction(() => document.querySelector('.deck-count').textContent.startsWith('2 '), null, { timeout: 13000 }).catch(() => problems.add('da sola non va avanti'));
  };
  const all = await Promise.allSettled([...FORMATS.map(visit), moving()]);
  for (const r of all) if (r.status === 'rejected') problems.add(`interrotto: ${r.reason.message.split('\n').slice(0, 3).join(' ')}`);
  await browser.close();
  console.log(problems.size ? [...problems].join('\n') : `Presentazione a posto: ${pages} pagine controllate`);
  process.exit(problems.size ? 1 : 0);
})();
