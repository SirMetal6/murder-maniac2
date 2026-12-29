// Prova intro, cambi pagina, impostazioni, partita in corso, data e ora, aggiornamento automatico. Uso: npm run build && node scripts/check-show.cjs [cartella-immagini]
const { chromium } = require('playwright');
const { cpSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const shots = process.argv[2];
const problems = [];
const say = (ok, text) => ok || problems.push(text);

(async () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'mm-'));
  const site = path.join(dir, 'site'), demo = path.join(dir, 'demo.html');
  cpSync(path.join(__dirname, '../dist'), site, { recursive: true });
  await require('./build-demo.cjs')(demo);
  const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webmanifest: 'application/manifest+json' };
  // Come GitHub Pages: il browser può tenersi le pagine per dieci minuti.
  const server = http.createServer((q, r) => {
    const file = path.join(site, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
    try { r.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] ?? 'application/octet-stream', 'cache-control': 'max-age=600' }).end(readFileSync(file)); } catch { r.writeHead(404).end(); }
  }).listen(0);
  await new Promise((f) => server.once('listening', f));
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const open = async (to, { intro = false, width = 390, height = 844 } = {}) => {
    const context = await browser.newContext({ viewport: { width, height }, locale: 'it', timezoneId: 'Europe/Rome' });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', (e) => problems.push(`errore: ${e.message}`));
    if (!intro) await page.addInitScript(() => localStorage.setItem('mm-intro', 'off'));
    await page.goto(to);
    return page;
  };
  const shot = (page, name) => shots && page.screenshot({ path: path.join(shots, `${name}.png`) });

  const opening = async () => {
    const page = await open(url, { intro: true });
    await page.locator('.opening').waitFor();
    say(!(await page.locator('.hero').count()), 'la home parte sotto l’intro');
    await page.locator('.opening').waitFor({ state: 'detached' });
    await page.locator('.hero').waitFor();
    await page.reload();
    await page.getByRole('button', { name: 'Salta' }).click();
    await page.locator('.opening').waitFor({ state: 'detached', timeout: 1500 }).catch(() => problems.push('l’intro non si salta'));
    // Cambio pagina: copre, cambia, scopre.
    await page.evaluate(() => { location.hash = '#/classifica'; });
    await page.locator('.passage.is-ranking').waitFor();
    say(await page.locator('.hero').count(), 'la pagina cambia prima che lo schermo sia coperto');
    await page.locator('.passage').waitFor({ state: 'detached' });
    say(!(await page.locator('.hero').count()), 'la classifica non si apre');
    await page.evaluate(() => { location.hash = '#/entra'; location.hash = '#/'; });
    await page.waitForTimeout(2300);
    say((await page.locator('.hero').count()) && !(await page.locator('.passage').count()), 'due cambi di fila si inceppano');
    await page.getByRole('button', { name: 'Impostazioni' }).click();
    await page.getByRole('switch', { name: /Intro/ }).click();
    await page.getByRole('switch', { name: /Schermate/ }).click();
    await shot(page, 'impostazioni');
    await page.reload();
    await page.locator('.hero').waitFor();
    say(!(await page.locator('.opening').count()), 'l’intro resta anche se spenta');
    await page.evaluate(() => { location.hash = '#/classifica'; });
    await page.waitForTimeout(150);
    say(!(await page.locator('.passage').count()) && !(await page.locator('.hero').count()), 'le schermate restano anche se spente');
  };

  const tutorial = async () => {
    const page = await open(url);
    await page.getByRole('button', { name: 'Tutorial', exact: true }).click();
    say((await page.locator('.video h2').innerText()) === 'Come si gioca', 'Tutorial non apre il video');
    const bar = page.getByRole('slider');
    await bar.focus();
    for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
    say(Number(await bar.inputValue()) >= 10, 'la barra del video non porta avanti');
    // Le scene si danno il cambio con un movimento unico: per un attimo ci sono tutte e due, poi resta solo la nuova.
    const move = await page.evaluate(async () => {
      document.querySelector('.video [aria-label="Scena successiva"]').click();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const layers = [...document.querySelectorAll('.film-layer')];
      return { n: layers.length, ms: layers.map((l) => l.getAnimations()[0]?.effect.getTiming().duration ?? 0) };
    });
    say(move.n === 2 && move.ms.every((t) => t >= 700), `il passaggio tra le scene non è fluido: ${JSON.stringify(move)}`);
    await page.waitForFunction(() => document.querySelectorAll('.film-layer').length === 1).catch(() => problems.push('la scena vecchia non se ne va'));
    await page.getByRole('button', { name: 'Chiudi il video' }).click();
    await page.waitForFunction(() => document.getElementById('storia').getBoundingClientRect().top < 200).catch(() => problems.push('chiuso il video non si arriva al Tutorial'));
  };

  const playing = async () => {
    const page = await open(`file://${demo}#/gioco`);
    await page.locator('.master').waitFor();
    const roles = await page.locator('.people > li').evaluateAll((l) => l.map((x) => [x.querySelector('b').textContent, x.querySelector('small').textContent.trim()]));
    const sheriff = roles.find(([, r]) => r.includes('Sceriffo'))[0];
    for (const [n] of roles.filter(([, r]) => !/Sceriffo|Maniac/.test(r)).slice(0, 2)) {
      await page.locator('.people > li > button').filter({ has: page.getByText(n, { exact: true }) }).click();
      await page.getByRole('switch', { name: 'In vita' }).click();
      await page.getByRole('button', { name: 'Elimina', exact: true }).last().click();
      await page.locator('.people > .gone').filter({ has: page.getByText(n, { exact: true }) }).waitFor();
    }
    await page.locator('.demo-bar select').selectOption({ label: sheriff });
    const scene = page.locator('dialog.event, dialog.clue-scene');
    const clear = async () => { for (let i = 0; i < 6; i++) { await page.waitForTimeout(250); if (await scene.count()) await scene.first().getByRole('button').last().click().catch(() => {}); } };
    await clear();
    const bar = (name) => page.locator('.tabs').getByRole('button', { name }).click();
    await bar('Profilo');
    say(!(await page.locator('button.stage-figure').count()), 'l’avatar è ancora un pulsante');
    await page.locator('.file').click();
    await page.getByRole('button', { name: 'Ricevuto' }).click();
    await clear();
    await page.locator('.power-card, .shot').first().waitFor();
    if (!(await page.locator('#shot-time').count())) await page.getByRole('button', { name: 'Spara', exact: true }).first().click();
    // Il colpo dello Sceriffo e il suo selettore stanno in ogni telefono.
    for (const [w, h] of [[320, 568], [360, 640], [375, 667], [390, 844], [412, 915], [430, 932]]) {
      await page.setViewportSize({ width: w, height: h });
      const out = await page.locator('.shot').evaluate((f) => [...f.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > innerWidth || r.left < 0; }).length + (document.documentElement.scrollWidth > innerWidth ? 1 : 0));
      say(!out, `${w}px: il colpo esce dallo schermo`);
      await page.locator('#shot-time').click();
      await page.waitForTimeout(500);
      const bad = await page.locator('.chooser').evaluate((d) => (d.scrollWidth > d.clientWidth ? 1 : 0) + [...d.querySelectorAll('button')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > innerWidth || r.left < 0; }).length);
      say(!bad, `${w}px: il selettore esce dallo schermo`);
      say(await page.getByRole('button', { name: 'Va bene' }).evaluate((e) => e.getBoundingClientRect().bottom <= innerHeight), `${w}px: "Va bene" non si vede`);
      await shot(page, `quando-${w}`);
      await page.getByRole('button', { name: 'Va bene' }).click();
    }
    say(!(await page.locator('input[type^=date], input[type=time]').count()), 'c’è ancora un selettore del telefono');
    await page.setViewportSize({ width: 390, height: 844 });
    await bar('Home');
    await page.locator('.idle').waitFor();
    const seen = new Set();
    await page.waitForFunction(() => document.querySelector('.idle')?.dataset.act !== 'lurk', null, { timeout: 8000 }).catch(() => say(false, 'la partita in corso resta ferma'));
    // Un tocco passa alla scena dopo. Con dei morti, i loro fantasmi riaffiorano.
    for (let i = 0; i < 30 && seen.size < 11; i++) {
      const act = await page.locator('.idle').getAttribute('data-act');
      const fresh = !seen.has(act);
      seen.add(act);
      if (fresh) {
        await page.waitForTimeout(2500);
        const same = await page.locator('.idle').getAttribute('data-act');
        if (same === act) await shot(page, `idle-${act}`);
        say(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${act}: la scena allarga la pagina`);
      }
      await page.locator('.idle').click({ position: { x: 8, y: 120 } });
    }
    for (const act of ['parade', 'peek', 'gossip', 'spotlight', 'photo', 'ghosts']) say(seen.has(act), `nella partita in corso manca la scena ${act}`);
  };

  const updating = async () => {
    const page = await open(url);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    const old = JSON.parse(readFileSync(path.join(site, 'version.json'))).build, next = String(Number(old) + 1);
    const assets = path.join(site, 'assets'), js = readdirSync(assets).find((f) => f.endsWith('.js') && readFileSync(path.join(assets, f), 'utf8').includes(old));
    const publish = () => {
      writeFileSync(path.join(assets, 'nuovo.js'), readFileSync(path.join(assets, js), 'utf8').replaceAll(old, next));
      const html = readFileSync(path.join(site, 'index.html'), 'utf8');
      writeFileSync(path.join(site, 'index.html'), html.replace(js, 'nuovo.js'));
      writeFileSync(path.join(site, 'version.json'), JSON.stringify({ build: next }));
    };
    const running = () => page.evaluate(() => document.querySelector('script[type=module]').src.split('/').pop());
    const back = () => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    publish();
    // Con qualcosa di aperto non si ricarica, poi sì, e una volta sola.
    await page.getByRole('button', { name: 'Impostazioni' }).click();
    await back();
    await page.waitForTimeout(700);
    say((await running()) === js, 'si aggiorna mentre c’è qualcosa di aperto');
    await page.keyboard.press('Escape');
    await back();
    await page.waitForFunction(() => document.querySelector('script[type=module]')?.src.endsWith('nuovo.js')).catch(() => problems.push('non si aggiorna da solo'));
    let loads = 0;
    page.on('load', () => loads++);
    await page.waitForTimeout(1200);
    say(loads <= 1 && !(await page.locator('.new-version').count()), 'si ricarica più volte');
  };

  await opening(); // l'aggiornamento cambia i file del sito: va per ultimo
  await Promise.all([tutorial(), playing()]);
  await updating();
  await browser.close();
  server.close();
  console.log(problems.length ? problems.join('\n') : 'Intro, cambi pagina, impostazioni, data e ora, aggiornamento: a posto');
  process.exit(problems.length ? 1 : 0);
})().catch((e) => { console.error([...problems, e.message].join('\n')); process.exit(1); });
