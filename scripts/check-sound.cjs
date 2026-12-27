// I suoni che dipendono dal telefono: una scena arretrata aspetta il primo tocco e poi suona; saltandola tace; a suoni spenti non aspetta.
const { chromium } = require('playwright');
const { mkdtempSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');

(async () => {
  const demo = path.join(mkdtempSync(path.join(os.tmpdir(), 'mm-')), 'demo.html');
  await require('./build-demo.cjs')(demo);
  const browser = await chromium.launch({ args: ['--autoplay-policy=document-user-activation-required'] });
  const free = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const problems = [];
  const start = async (off, hash, from = browser) => {
    const context = await from.newContext({ viewport: { width: 390, height: 844 }, locale: 'it' });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', (e) => problems.push(`errore: ${e.message}`));
    await page.addInitScript((mute) => {
      if (mute) for (const k of ['mm-sound', 'mm-music']) localStorage.setItem(k, 'off');
      localStorage.setItem('mm-intro', 'off');
      window.notes = 0;
      // Come su un telefono: i clic finti degli script non sbloccano l'audio, i tocchi veri sì.
      let touched = false;
      for (const e of ['pointerdown', 'keydown']) addEventListener(e, (x) => { touched ||= x.isTrusted; }, true);
      const resume = AudioContext.prototype.resume;
      AudioContext.prototype.resume = function () { return touched ? resume.call(this) : Promise.reject(new Error('serve un tocco')); };
      for (const k of ['OscillatorNode', 'AudioBufferSourceNode']) {
        const start = window[k].prototype.start;
        window[k].prototype.start = function (...a) { window.notes++; return start.apply(this, a); };
      }
    }, off);
    await page.goto(`file://${demo}${hash}`);
    return page;
  };
  const open = async (off) => {
    const page = await start(off, '#/gioco');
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
      // Si apre in home. Dove si può la musica parte da sola, altrimenti al primo tocco, anche fuori dai pulsanti.
      (async () => {
        const page = await start(false, '#/', free);
        await page.locator('.hero').waitFor();
        await page.waitForTimeout(500);
        if (!(await notes(page))) problems.push('dove si può, la musica non parte da sola');
      })(),
      ...['.hero-copy p', '.top-keys button'].map(async (spot) => {
        const page = await start(false, '#/');
        await page.locator('.hero').waitFor();
        await page.waitForTimeout(500);
        if (await notes(page)) problems.push('home: suona prima del tocco');
        await page.locator(spot).first().click();
        await page.waitForTimeout(500);
        const n = await notes(page);
        if (!n) problems.push(`home: toccando ${spot} la musica non parte`);
        if (spot.startsWith('.top')) {
          await page.locator(spot).first().click();
          if (await page.evaluate(() => localStorage.getItem('mm-music')) !== 'off') problems.push('il secondo tocco sull\'altoparlante non spegne');
        }
      }),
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
  await free.close();
  console.log(problems.length ? problems.join('\n') : 'Suoni a posto');
  process.exit(problems.length ? 1 : 0);
})();
