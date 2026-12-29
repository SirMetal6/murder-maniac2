// Guarda le scene con le animazioni accese, nella demo. Uso: node scripts/check-scenes.cjs [cartella-immagini], con PARTE=1, 2 o 3 per farne solo una parte.
const { chromium } = require('playwright');
const { mkdtempSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const shots = process.argv[2];
const problems = [];

(async () => {
  const demo = path.join(mkdtempSync(path.join(os.tmpdir(), 'mm-')), 'demo.html');
  await require('./build-demo.cjs')(demo);
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Rome', locale: 'it' });
  page.setDefaultTimeout(6000);
  page.on('pageerror', (e) => problems.push(`errore: ${e.message}`));
  await page.addInitScript(() => localStorage.setItem('mm-intro', 'off'));
  await page.goto(`file://${demo}#/gioco`);
  await page.locator('.master').waitFor();
  const roles = await page.locator('.people > li').evaluateAll((l) => l.map((x) => [x.querySelector('b').textContent, x.querySelector('small').textContent.trim()]));
  const who = (role) => roles.filter(([, r]) => r.includes(role)).map(([n]) => n);
  const as = async (name) => { await page.locator('.demo-bar select').selectOption({ label: name }); await page.waitForTimeout(150); };
  const bar = (name) => page.locator('.tabs').getByRole('button', { name }).click();
  const tab = async (name) => {
    if (await page.locator('.master').count()) return bar(name);
    await bar(name === 'Ruolo' ? 'Profilo' : 'Home');
    if (name === 'Tribunale') await page.locator('.contact', { hasText: name }).click();
  };
  const tap = (name) => page.getByRole('button', { name, exact: true }).last().click();
  const pick = async (label, what) => {
    await page.getByRole('button').and(page.getByLabel(label)).click();
    const list = page.locator('.choice button');
    await (typeof what === 'number' ? list.nth(what) : list.filter({ has: page.getByText(what, { exact: true }) })).click();
    await page.locator('.choice').waitFor({ state: 'detached' });
  };
  const act = page.locator('dialog.act');
  const event = page.locator('dialog.event:not(.act)');
  /** Fotogrammi della scena, poi si chiude. Alla fine tutto deve essere fermo al suo posto e leggibile. */
  const film = async (name, box = act, end = 4200) => {
    await box.waitFor();
    const start = Date.now();
    for (const t of [500, 1000, 1700, end]) {
      await page.waitForTimeout(Math.max(0, t - (Date.now() - start)));
      if (shots) await page.screenshot({ path: path.join(shots, `${name}-${t}.png`) });
    }
    for (const x of await box.first().locator('.show-text > *').evaluateAll((l) => l.map((e) => [e.textContent, getComputedStyle(e).opacity]))) if (x[1] !== '1') problems.push(`${name}: non si legge "${x[0]}"`);
    await box.first().locator('.show-text .btn').last().click();
    await box.waitFor({ state: 'detached', timeout: 1500 }).catch(() => {});
  };
  let first = true;
  const file = async () => {
    await tab('Ruolo');
    await page.locator('.file').click();
    const box = page.locator('.reveal');
    if (!(await box.count())) return;
    if (first) {
      first = false;
      // Finché il colore non arriva, niente deve dire il ruolo o la fazione.
      for (const t of [1700, 700, 500]) {
        await page.waitForTimeout(t);
        const early = await box.locator('.show-text > :not(h2), .glyph, .btn').evaluateAll((l) => l.filter((e) => getComputedStyle(e).opacity !== '0').map((e) => e.textContent));
        // Con il computer carico le immagini tardano: conta il tempo della scena, non quello dell'orologio.
        const at = await box.locator('.flood').evaluate((e) => e.getAnimations()[0]?.currentTime ?? Infinity);
        if (early.length && at < 3150) problems.push(`la scoperta del ruolo anticipa: ${early.join(', ')}`);
        if (shots) await page.screenshot({ path: path.join(shots, `scoperta-${t}.png`) });
      }
      await page.waitForTimeout(1300);
      if (shots) await page.screenshot({ path: path.join(shots, 'scoperta-4200.png') });
      await page.waitForTimeout(1200);
      if ((await box.locator('.faction-tag').evaluate((e) => getComputedStyle(e).opacity)) !== '1') problems.push('la fazione non compare');
    } else await box.getByRole('button', { name: 'Salta' }).click();
    await box.getByRole('button', { name: 'Ricevuto' }).click();
  };
  const [maniac, mate] = who('Maniac');
  const [notary] = who('Notaio');
  const [judge] = who('Giudice');
  const [jester] = who('Giullare');
  const quick = async () => { await page.waitForTimeout(150); while (await event.count()) { await event.locator('.show-text .btn').last().click(); await page.waitForTimeout(150); } };
  const part = process.env.PARTE ?? 'tutto';
  try {
    if (part !== '2' && part !== '3') {
      await as(who('Portinaia')[0]); await file(); await pick('Chi tieni d’occhio', who('Barista')[0]); await tap(`Tieni d’occhio ${who('Barista')[0]}`); await tap('Apri lo spioncino'); await film('spioncino');
      await as(who('Barista')[0]); await file(); await pick('A chi offri da bere', maniac); await tap(`Offri da bere a ${maniac}`); await tap('Versa'); await film('bevuta');
      await as(who('Portinaia')[0]); await file(); await film('movimento');
      // Il Maniac ha bevuto: l'agguato fallisce.
      await as(maniac); await file(); await pick('Vittima', judge); await page.getByLabel('Luogo').fill('Cantina'); await tap('Invia la segnalazione'); await page.waitForTimeout(150);
      await as('Mastermind'); await tab('Delitti'); await tap('Controlla e registra'); await tap('Registra il delitto'); await tap('Registra il delitto'); await page.waitForTimeout(150);
      await as(judge); await film('ubriaco', page.locator('dialog.by-saved'));
      await as(who('Cacciatore')[0]); await file(); await film('bersaglio');
      await as(who('Ventriloquo')[0]); await file(); await pick('Di chi rubi la voce', judge); await page.getByLabel('Cosa gli fai dire').fill('Sono stato io, lo confesso.'); await tap(`Parla come ${judge}`); await tap('Parla'); await film('marionetta');
      await as(who('Medico')[0]); await file(); await pick('Chi proteggi', judge); await tap(`Proteggi ${judge}`); await tap('Proteggi'); await film('scudo');
    }
    if (part !== '1' && part !== '3') {
      const [seer] = who('Sensitiva'); const [press] = who('Giornalista'); const [forger] = who('Falsario'); const [digger] = who('Becchino');
      await as(seer); await file(); await pick('La prima persona', maniac); await pick('La seconda persona', judge); await tap('Senti il legame'); await tap('Concentrati'); await film('legame');
      await as(press); await file(); await page.getByLabel('Il tuo articolo').fill('Qualcuno ha visto una luce in cantina, alle tre di notte.'); await tap('Pubblica senza firma'); await tap('In stampa'); await film('giornale');
      await as(forger); await file(); await pick('Vittima', notary); await page.getByLabel('Luogo').fill('Cantina'); await page.getByRole('switch', { name: /Bollettino falso/ }).click(); await tap('Invia la segnalazione'); await film('falso');
      await as('Mastermind'); await tab('Delitti'); await tap('Controlla e registra'); await pick('Il bollettino esce', 0); await tap('Registra il delitto'); await tap('Registra il delitto');
      await page.waitForTimeout(400);
      await as(press); await event.waitFor(); await film('delitto', event); await film('testamento', event);
      await file(); await pick('Il delitto', notary); await tap('Vai sul posto'); await tap('Indaga'); await film('inchiesta');
      await as(digger); for (let i = 0; i < 2; i++) { await event.waitFor(); await event.locator('.show-text .btn').last().click(); await page.waitForTimeout(100); }
      await file(); await pick('Chi riesumi', notary); await tap(`Scopri chi era ${notary}`); await tap('Riesuma'); await film('bara');
    }
    if (part !== '1' && part !== '3') {
      const [saboteur] = who('Sabotatore');
      await as(saboteur); await quick(); await file(); await pick('Chi saboti', judge); await tap(`Sabota ${judge}`); await tap('Sabota'); await film('sabotaggio');
      await as(judge); for (let i = 0; i < 2; i++) { await event.waitFor(); await event.locator('.show-text .btn').last().click(); await page.waitForTimeout(100); }
      await film('sabotato', page.locator('dialog.by-jam'));
    }
    if (part !== '1' && part !== '2') {
      const [lawyer] = who('Avvocato');
      await as('Mastermind'); await tab('Tribunale'); await tap('Apri il Tribunale');
      await as(lawyer); await quick(); await file(); await pick('Chi difendi', jester); await tap(`Difendi ${jester}`); await tap('Accetta il caso'); await film('difesa');
      await as(judge); while (!(await page.locator('dialog.by-court').count())) { await event.waitFor(); await event.locator('.show-text .btn').last().click(); await page.waitForTimeout(150); } await film('aula', page.locator('dialog.by-court'));
      for (const n of [judge, who('Sensitiva')[0]]) { await as(n); await quick(); await tab('Tribunale'); await page.locator('.vote label', { hasText: jester }).click(); await tap(`Conferma: ${jester}`); await page.waitForTimeout(150); }
      await as('Mastermind'); await tab('Tribunale'); await tap('Chiudi e conta'); await tap('Chiudi e conta'); await page.waitForTimeout(200);
      await as(judge); await film('obiezione', page.locator('dialog.by-defense')); await film('condanna', page.locator('dialog.by-verdict'));
      await as(jester); await film('morte', page.locator('.dead-screen'), 5000); await quick(); await file(); await film('vittoria');
    }
  } catch (e) {
    problems.push(`interrotto: ${e.message.split('\n').slice(0, 3).join(' ')}`);
    if (shots) await page.screenshot({ path: path.join(shots, 'errore.png') });
  }
  await browser.close();
  console.log(problems.length ? problems.join('\n') : 'Scene a posto');
  process.exit(problems.length ? 1 : 0);
})();
