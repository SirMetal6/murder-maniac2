// I suoni che dipendono dal telefono: una scena arretrata aspetta il primo tocco e poi suona; saltandola tace; a suoni spenti non aspetta.
const { chromium } = require('playwright');
const { mkdtempSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');

(async () => {
  const demo = path.join(mkdtempSync(path.join(os.tmpdir(), 'mm-')), 'demo.html');
  await require('./build-demo.cjs')(demo);
  const browser = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
  const problems = [];
  const open = async (off) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'it' });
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
    await page.goto(`file://${demo}#/gioco`);
    await page.locator('.master').waitFor();
    // Clic finti: per il browser nessuno ha ancora toccato lo schermo.
    const press = (name) => page.getByRole('button', { name }).last().evaluate((b) => b.click());
    await press('Tribunale');
    await press('Apri il Tribunale');
    const [player] = await page.locator('.demo-bar option').evaluateAll((l) => l.map((o) => o.textContent).filter((t) => t !== 'Mastermind'));
    await page.locator('.demo-bar select').selectOption({ label: player });
    return page;
  };
  const notes = (page) => page.evaluate(() => window.notes);
  try {
    await Promise.all([
      (async () => {
        const page = await open(false);
        const knock = page.getByRole('dialog', { name: 'È successo qualcosa' });
        await knock.waitFor();
        if (process.argv[2]) { await page.waitForTimeout(900); await page.screenshot({ path: path.join(process.argv[2], 'busta.png') }); }
        if (await notes(page)) problems.push('suona prima del tocco');
        await knock.getByRole('button', { name: 'Guarda' }).click();
        await page.locator('dialog.by-court').waitFor();
        await page.waitForTimeout(400);
        if ((await notes(page)) < 8) problems.push(`dopo il tocco la scena è muta (${await notes(page)})`);
        await page.locator('dialog.by-court').getByRole('button', { name: 'Più tardi' }).click();
        await page.waitForTimeout(300);
        if (await page.locator('dialog[open]').count()) problems.push('la busta torna dopo il tocco');
      })(),
      (async () => {
        const page = await open(true);
        await page.locator('dialog.by-court').waitFor();
        if (await page.locator('.by-knock').count()) problems.push('a suoni spenti la busta aspetta lo stesso');
        await page.waitForTimeout(300);
        if (await notes(page)) problems.push('a suoni spenti si sente qualcosa');
      })(),
    ]);
  } catch (e) { problems.push(`interrotto: ${e.message.split('\n').slice(0, 3).join(' ')}`); }
  await browser.close();
  console.log(problems.length ? problems.join('\n') : 'Suoni a posto');
  process.exit(problems.length ? 1 : 0);
})();
