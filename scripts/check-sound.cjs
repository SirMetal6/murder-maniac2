// L'apertura: dove il browser blocca l'audio il primo tocco fa partire tutto; dove lo permette parte da solo; a suoni spenti non si aspetta.
const { chromium } = require('playwright');
const { mkdtempSync, readFileSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');

(async () => {
  const demo = path.join(mkdtempSync(path.join(os.tmpdir(), 'mm-')), 'demo.html');
  await require('./build-demo.cjs')(demo);
  const browser = await chromium.launch({ args: ['--autoplay-policy=document-user-activation-required'] });
  const free = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
  const problems = [];
  const open = async (off, hash = '#/', from = browser) => {
    const context = await from.newContext({ viewport: { width: 390, height: 844 }, locale: 'it' });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', (e) => problems.push(`errore: ${e.message}`));
    await page.addInitScript((mute) => {
      if (mute) for (const k of ['mm-sound', 'mm-music']) localStorage.setItem(k, 'off');
      window.notes = 0;
      for (const k of ['OscillatorNode', 'AudioBufferSourceNode']) {
        const start = window[k].prototype.start;
        window[k].prototype.start = function (...a) { window.notes++; return start.apply(this, a); };
      }
    }, off);
    await page.goto(`file://${demo}${hash}`);
    return page;
  };
  const notes = (page) => page.evaluate(() => window.notes);
  try {
    await Promise.all([
      // Bloccato: copertina muta, poi un tocco e la musica parte.
      ...['#/', '#/gioco'].map(async (hash) => {
        const page = await open(false, hash);
        const enter = page.getByRole('button', { name: 'Entra', exact: true });
        await enter.waitFor();
        await page.waitForTimeout(1100);
        if (process.argv[2]) await page.screenshot({ path: path.join(process.argv[2], `apertura${hash.length}.png`) });
        if (await notes(page)) problems.push(`${hash}: suona prima del tocco`);
        await page.evaluate(axe);
        for (const v of await page.evaluate(async () => (await axe.run('.gate')).violations.map((x) => x.id))) problems.push(`apertura, axe ${v}`);
        for (const [width, height] of [[320, 568], [844, 390], [1280, 800], [390, 844]]) {
          await page.setViewportSize({ width, height });
          if (await page.locator('.gate').evaluate((e) => e.offsetHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth)) problems.push(`l'apertura non sta in ${width}x${height}`);
          if (process.argv[2]) { await page.waitForTimeout(1100); await page.screenshot({ path: path.join(process.argv[2], `apertura-${width}.png`) }); }
        }
        await enter.click();
        await page.locator(hash === '#/' ? '.hero' : '.master').waitFor();
        await page.waitForTimeout(500);
        if (!(await notes(page))) problems.push(`${hash}: dopo il tocco non parte la musica`);
        if (hash === '#/') return;
        // Una scena arrivata prima di aprire suona appena compare.
        await page.getByRole('button', { name: 'Tribunale' }).last().click();
        await page.getByRole('button', { name: 'Apri il Tribunale' }).last().click();
        const [player] = await page.locator('.demo-bar option').evaluateAll((l) => l.map((o) => o.textContent).filter((t) => t !== 'Mastermind'));
        const before = await notes(page);
        await page.locator('.demo-bar select').selectOption({ label: player });
        await page.locator('dialog.by-court').waitFor();
        await page.waitForTimeout(400);
        if ((await notes(page)) < before + 8) problems.push('la scena è muta');
      }),
      (async () => {
        const page = await open(false);
        await page.getByRole('button', { name: 'Entra senza audio' }).click();
        await page.locator('.hero').waitFor();
        await page.waitForTimeout(500);
        if (await notes(page)) problems.push('senza audio si sente qualcosa');
        await page.reload();
        await page.locator('.hero').waitFor();
      })(),
      (async () => {
        const page = await open(true);
        await page.locator('.hero').waitFor();
        await page.waitForTimeout(300);
        if (await notes(page)) problems.push('a suoni spenti si sente qualcosa');
      })(),
      (async () => {
        const page = await open(false, '#/', free);
        await page.locator('.hero').waitFor();
        await page.waitForTimeout(500);
        if (!(await notes(page))) problems.push('dove si può, la musica non parte da sola');
      })(),
    ]);
  } catch (e) { problems.push(`interrotto: ${e.message.split('\n').slice(0, 3).join(' ')}`); }
  await browser.close();
  await free.close();
  console.log(problems.length ? problems.join('\n') : 'Suoni a posto');
  process.exit(problems.length ? 1 : 0);
})();
