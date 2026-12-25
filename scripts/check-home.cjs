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
      await page.locator('.card-slot').evaluate((e) => e.scrollIntoView({ block: 'center' }));
      const { width: w, height: h } = await page.locator('.card').boundingBox();
      await page.locator('.card').click({ position: { x: w / 2, y: h - 30 }, force: true });
      if ((await page.locator('.card').count()) !== 1 || (await page.locator('.roles-box h3').innerText()) === role) fail('toccando la carta il ruolo non cambia');
      // La carta resta dov'è, intera e senza pulsanti sopra.
      await page.waitForTimeout(150);
      const r = await page.locator('.card').boundingBox();
      if (zoom === 1 && (r.y < 0 || r.y + r.height > 844 || (width < 860 && Math.abs(r.x + r.width / 2 - width / 2) > 2))) fail(`il ruolo pescato non è al centro: ${JSON.stringify(r)}`);
      if (zoom === 1 && (await page.locator('.sticky').count())) fail('il pulsante fisso copre il ruolo pescato');
      if (new Set(await page.locator('.spot').evaluateAll((l) => l.map((e) => e.dataset.role))).size !== 7) fail('sul manifesto non ci sono sette ruoli diversi');
      if ((await page.locator('.rules, .weapons, .facts').count()) || !(await page.evaluate(() => document.querySelector('.story').getBoundingClientRect().bottom <= document.querySelector('.roles').getBoundingClientRect().top + 1))) fail('sotto il regolamento devono esserci solo i ruoli');
      if ((await page.locator('.brief li').count()) !== 6) fail('mancano i riquadri in breve');
      // Su un telefono ogni sezione sta in uno schermo.
      if (width === 390 && zoom === 1) {
        for (const q of ['.story', '.rank-teaser']) { const h = await page.locator(q).evaluate((e) => e.offsetHeight); if (h > 844) fail(`${q} è alta ${h}`); }
        // Le descrizioni dei ruoli sono lunghe diverse: si guardano tutte.
        const tall = new Map();
        for (let i = 0; i < 400 && tall.size < 20; i++) { const [n, h] = await page.evaluate(async () => { document.querySelector('.card-tap').click(); await new Promise(requestAnimationFrame); return [document.querySelector('.roles-box h3').textContent, document.querySelector('.roles').offsetHeight]; }); tall.set(n, h); }
        if (tall.size < 20) fail('non escono tutti i ruoli');
        for (const [n, h] of tall) if (h > 844) fail(`con ${n} la sezione ruoli è alta ${h}`);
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
  // Con le animazioni attive: tutto entra in scena.
  const page = await browser.newPage({ viewport: { width: 390, height: 1100 }, hasTouch: true });
  await page.goto(url);
  // La presentazione è ferma: si muove solo scorrendo, con il dito, la tastiera o i pulsanti.
  const track = page.locator('.story-track');
  await track.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  const place = () => track.evaluate((e) => Math.round(e.scrollLeft));
  await page.waitForTimeout(3500);
  const still = await track.screenshot();
  await page.waitForTimeout(3000);
  if ((await place()) !== 0 || !still.equals(await track.screenshot())) problems.push('la presentazione si muove da sola');
  if (await page.locator('.sticky').count()) problems.push('il pulsante fisso copre la presentazione');
  const now = async (n) => { await page.waitForFunction((n) => Number(document.querySelector('.story').dataset.at) === n, n, { timeout: 3000 }).catch(() => problems.push(`la presentazione non arriva alla scena ${n + 1}`)); await page.waitForTimeout(500); };
  const box = await track.boundingBox();
  await page.mouse.move(box.x + 100, box.y + 100);
  await page.mouse.wheel(250, 0);
  await now(1);
  await page.getByRole('button', { name: 'Indietro', exact: true }).click(); await now(0);
  const scenes = await page.locator('.story-box').count();
  for (let i = 1; i <= scenes; i++) {
    if (i > 1) { await page.getByRole('button', { name: 'Avanti', exact: true }).click(); await now(i - 1); }
    // La scena parte, le altre aspettano; "Rivedi" la fa ripartire.
    const alive = () => page.evaluate(() => [...document.querySelectorAll('.story-box')].map((b) => b.querySelector('.tale-set').getAnimations({ subtree: true }).some((a) => a.playState === 'running')));
    if (!(await alive()).every((on, k) => on === (k === i - 1)) && i > 1) problems.push(`scena ${i}: animazioni sbagliate ${await alive()}`);
    if (i === 5 || shots) { await page.waitForTimeout(5200); if ((await alive()).some(Boolean)) problems.push(`scena ${i}: non si ferma più`); }
    if (i === 5) { await page.getByRole('button', { name: 'Rivedi la scena' }).click(); if (!(await alive())[4]) problems.push('la scena non si rivede'); await page.waitForTimeout(shots ? 6000 : 0); }
    if (shots) await page.locator('.story').screenshot({ path: path.join(shots, `scena-${i}.png`) });
  }
  await page.getByRole('button', { name: 'Da capo' }).click(); await now(0);
  for (const [name, n] of [['Indagini', 9], ['Delitti', 4], ['Finale', 14], ['Inizio', 0]]) { await page.getByRole('button', { name, exact: true }).click(); await now(n); if ((await page.locator('.story-chapters [aria-current]').innerText()) !== name) problems.push(`capitolo ${name} non segnato`); }
  for (const id of ['.finale .btn']) {
    await page.locator(id).scrollIntoViewIfNeeded();
    for (const li of await page.locator(`${id} > li`).all()) { await li.scrollIntoViewIfNeeded(); await page.waitForTimeout(80); }
  }
  // I video: partono, avanzano da soli, si fermano in pausa e si chiudono. Mai più larghi o più alti del telefono.
  await page.setViewportSize({ width: 390, height: 664 });
  if ((await page.locator('.video-row button').count()) !== 29) problems.push('mancano dei video');
  await page.getByRole('button', { name: /Il gioco in un minuto/ }).click();
  const text = page.locator('.video-text'), first = await text.innerText();
  await page.evaluate(axe);
  for (const v of await page.evaluate(async () => (await axe.run('.video')).violations.map((x) => x.id))) problems.push(`video, axe ${v}`);
  if (await page.locator('.video').evaluate((e) => e.scrollHeight > innerHeight + 1 || e.scrollWidth > innerWidth)) problems.push('il video non sta nello schermo');
  await page.waitForFunction((t) => document.querySelector('.video-text').innerText !== t, first, { timeout: 12000 }).catch(() => problems.push('il video non avanza da solo'));
  await page.getByRole('button', { name: 'Pausa' }).click();
  const held = () => page.locator('.video-time i').evaluate((e) => e.getBoundingClientRect().width);
  const w = await held(); await page.waitForTimeout(600); if ((await held()) !== w) problems.push('la pausa non ferma il video');
  await page.keyboard.press('Escape'); if (await page.locator('.video').count()) problems.push('il video non si chiude');
  await page.setViewportSize({ width: 390, height: 1100 });
  await page.evaluate(() => scrollTo(0, 1e6));
  await page.waitForTimeout(500);
  const waiting = await page.locator('.wait').count();
  if (waiting) problems.push(`${waiting} elementi non entrano mai in scena`);
  // La carta dei ruoli cambia toccandola e anche da sola, senza spostare la pagina; la copertina si anima.
  await Promise.all([[390, 664], [390, 844], [1280, 800]].map(async ([width, height]) => {
    const moving = await browser.newPage({ viewport: { width, height } });
    const fail = (m) => problems.push(`animato ${width}x${height}: ${m}`);
    await moving.goto(url);
    await moving.locator('.spot-say').first().waitFor({ timeout: 6000 }).catch(() => fail('sulla copertina non parla nessuno'));
    await moving.waitForFunction(() => document.querySelector('.spot-ghost, .spot-jail'), null, { timeout: 15000 }).catch(() => fail('sulla copertina non succede niente'));
    if (shots) await moving.screenshot({ path: path.join(shots, `copertina-${width}-${height}.png`) });
    await moving.locator('.card-slot').evaluate((e) => e.scrollIntoView({ block: 'center' }));
    const role = () => moving.locator('.roles-box h3').innerText();
    const [y, before] = [await moving.evaluate(() => scrollY), await role()];
    await moving.locator('.card-tap').evaluate((b) => b.click());
    const after = await role();
    if (after === before) fail('toccando la carta il ruolo non cambia');
    await moving.waitForFunction((r) => document.querySelector('.roles-box h3').textContent !== r, after, { timeout: 9000 }).catch(() => fail('la carta non cambia da sola'));
    if ((await moving.evaluate(() => scrollY)) !== y) fail('la carta sposta la pagina');
    await moving.close();
  }));
  await browser.close();
  await server.close();
  console.log(problems.length ? problems.join('\n') : 'Tutto a posto: 10 controlli superati');
  process.exit(problems.length ? 1 : 0);
})();
