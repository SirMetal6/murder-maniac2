// Gioca una partita intera nella demo, in un browser vero, e controlla ogni schermata.
// Uso: node scripts/check-game.cjs [cartella-immagini]
const { chromium } = require('playwright');
const { mkdtempSync, readFileSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const shots = process.argv[2];
const problems = new Set();
let screens = 0;

(async () => {
  const file = path.join(mkdtempSync(path.join(os.tmpdir(), 'mm-')), 'demo.html');
  await require('./build-demo.cjs')(file);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', timezoneId: 'Europe/Rome', locale: 'it' });
  page.setDefaultTimeout(5000);
  page.on('console', (m) => m.type() === 'error' && problems.add(`console: ${m.text()}`));
  page.on('pageerror', (e) => problems.add(`errore: ${e.message}`));
  await page.goto(`file://${file}#/gioco`);
  await page.evaluate(axe);

  const check = async (name) => {
    screens++;
    for (const [width, zoom] of [[320, 1], [390, 1], [1280, 1], [320, 2]]) {
      await page.setViewportSize({ width, height: 844 });
      await page.evaluate((z) => (document.documentElement.style.fontSize = z > 1 ? '200%' : ''), zoom);
      // La barra si rimisura al fotogramma dopo.
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const found = await page.evaluate(async () => {
        const out = [];
        if (document.documentElement.scrollWidth > innerWidth) out.push(`scorrimento orizzontale ${document.documentElement.scrollWidth}`);
        for (const e of document.querySelectorAll('a,button,select,input:not([type=radio],[type=range]),summary')) {
          const r = (e.type === 'checkbox' ? e.closest('label') : e).getBoundingClientRect();
          if (r.height > 130 && getComputedStyle(document.documentElement).fontSize === '16px' && e.classList.contains('btn')) out.push(`pulsante gonfio: ${e.textContent.slice(0, 30)}`);
          if (r.height && r.height < 44) out.push(`controllo basso: ${e.textContent.slice(0, 30)}`);
        }
        for (const e of document.querySelectorAll('body *')) {
          if (e.closest('.sr,option,script,style,svg') || !e.getClientRects().length) continue;
          if (![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue;
          const s = getComputedStyle(e);
          if (parseFloat(s.fontSize) < 14) out.push(`testo piccolo: ${e.textContent.slice(0, 30)}`);
          if (s.display !== 'inline' && !['SELECT', 'TEXTAREA'].includes(e.tagName) && e.scrollWidth > e.clientWidth + 1) out.push(`testo tagliato: ${e.textContent.slice(0, 30)}`);
        }
        const tabs = [...document.querySelectorAll('.tabs button')].map((b) => b.getBoundingClientRect());
        const bar = document.querySelector('.tabs');
        if (bar && getComputedStyle(document.documentElement).fontSize === '16px' && bar.scrollWidth > bar.clientWidth + 1) out.push('il menu non ci sta');
        for (const [i, r] of tabs.entries()) if (i && r.left < tabs[i - 1].right - 1 && r.top < tabs[i - 1].bottom - 1) out.push('voci del menu accavallate');
        const res = await axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] });
        return out.concat(res.violations.map((v) => `axe ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target).join(', ')}`));
      });
      for (const f of found) problems.add(`${name} ${width}px${zoom > 1 ? ' 200%' : ''}: ${f}`);
      if (shots && (width !== 320 || zoom > 1)) await page.screenshot({ path: path.join(shots, `${name}-${width}${zoom > 1 ? '-200' : ''}.png`), fullPage: width === 390 && !(await page.locator('dialog').count()) });
    }
    await page.evaluate(() => (document.documentElement.style.fontSize = ''));
    await page.setViewportSize({ width: 390, height: 844 });
  };
  const event = page.locator('dialog.event');
  const pass = async () => { while (await event.count()) await event.getByRole('button', { name: /^(Continua|Ricevuto|Più tardi)$/ }).click(); };
  const as = async (name, keep = false) => {
    await page.locator('.demo-bar select').selectOption({ label: name });
    await page.locator(name === 'Mastermind' ? '.master' : '.game:not(.master), .moment').waitFor();
    if (!keep) await pass();
  };
  const tab = (name) => page.locator('.tabs').getByRole('button', { name }).click();
  const tap = (name) => page.getByRole('button', { name, exact: true }).click();
  const see = async (text) => { try { await page.locator('main').getByText(text).locator('visible=true').first().waitFor(); } catch { throw new Error(`non trovo: ${text}`); } };
  const never = async (text, why) => { if (await page.locator('main').getByText(text).count()) problems.add(why); };

  try {
    // Mastermind: scopre i ruoli.
    await page.locator('.master').waitFor();
    const roles = {};
    for (const li of await page.locator('.people > li').all()) roles[await li.locator('b').innerText()] = (await li.locator('small').innerText()).trim();
    const who = (role) => Object.keys(roles).filter((n) => roles[n].includes(role));
    const [maniac, mate] = who('Maniac');
    const [victim] = who('Superstite');
    const [other] = who('Sindaco');
    const [sheriff] = who('Sceriffo');
    const [spy] = who('Spia');
    const [judge] = who('Giudice');
    await page.locator('.people button').first().click();
    await check('mastermind-giocatori');

    // Fascicoli: identici da chiusi, con complici solo per i Maniac.
    await as(maniac); await check('giocatore-partita');
    await tab('Ruolo'); await check('fascicolo-chiuso');
    await never('complici', 'il fascicolo chiuso rivela il ruolo');
    await page.locator('.file').click(); await page.getByRole('dialog').waitFor(); await check('scoperta-ruolo'); await tap('Lo so solo io'); await see('I tuoi complici'); await see(mate); await check('fascicolo-maniac');
    await as(spy); await tab('Ruolo'); await page.locator('.file').click(); await tap('Lo so solo io');
    await page.getByLabel('La domanda di oggi').fill('Dov’era Bruno alle nove?'); await tap('Invia la domanda'); await see('In attesa di risposta.');
    await check('fascicolo-spia');

    // Appunti: salvati anche cambiando subito scheda.
    await tab('Appunti'); await page.getByLabel(/Alibi/).fill('Bruno mente'); await tab('Partita');
    await tab('Appunti'); await page.waitForTimeout(300); await tab('Partita'); await tab('Appunti');
    if ((await page.getByLabel(/Alibi/).inputValue()) !== 'Bruno mente') problems.add('gli appunti si perdono cambiando scheda');
    await check('appunti');

    // Taccuino, alibi, ultime parole e chat.
    await as(other); await tab('Appunti');
    await page.getByRole('group', { name: maniac }).getByRole('button', { name: 'Sospetto' }).click();
    await page.getByLabel('Dove sei adesso?').fill('Terrazza'); await page.locator('.chip', { hasText: spy }).click(); await tap('Salva l’alibi'); await see(`con ${spy}`); await check('taccuino');
    await as(victim); await tab('Appunti'); await page.getByLabel(/La tua frase/).fill('Ditelo al gatto.'); await tap('Salva'); await see('Pronte');
    await as(other); await tab('Chat'); await check('contatti'); await page.locator('.contact', { hasText: 'Canale segreto' }).click(); await see('Accesso negato'); await check('canale-negato'); await page.getByLabel('Torna ai contatti').click(); await page.locator('.contact', { hasText: 'Generale' }).click(); await page.getByLabel('Messaggio').fill('Chi ha spento la musica?'); await tap('Invia'); await see('Chi ha spento la musica?');
    await as('Mastermind'); await tab('Messaggi'); await page.locator('.contact', { hasText: 'Generale' }).click(); await page.getByRole('textbox', { name: 'Messaggio' }).first().fill('Buona fortuna a tutti.'); await tap('Invia'); await see('Buona fortuna a tutti.');
    await as(other); await tab('Chat'); await see('Buona fortuna a tutti.'); if ((await page.locator('.contact em').count()) !== 1) problems.add('manca il numero dei messaggi da leggere'); await page.locator('.contact', { hasText: 'Generale' }).click(); await check('chat');
    await tab('Chat'); await page.locator('.contact', { hasText: spy }).click(); await page.getByLabel('Messaggio').fill('Ci vediamo in terrazza.'); await tap('Invia'); await see('Ci vediamo in terrazza.');
    await as(judge); await tab('Chat'); await never('terrazza', 'un messaggio privato si vede ad altri');
    await as(spy); await tab('Chat'); await see('Ci vediamo in terrazza.'); await page.locator('.contact', { hasText: other }).click(); await check('chat-privata');
    await as(mate); await tab('Chat'); await page.locator('.contact', { hasText: 'Canale segreto' }).click(); await page.getByLabel('Messaggio').fill('Stanotte tocca a te.'); await tap('Invia'); await see('Stanotte tocca a te.');
    await as(maniac); await tab('Chat'); await never('Stanotte', 'il canale segreto si legge dai contatti'); await tab('Ruolo'); await page.locator('.file').click(); await tap('Apri il canale segreto: 1 da leggere'); await see('Stanotte tocca a te.'); await check('canale-segreto');

    // Delitto con ritardo: la vittima lo sa, gli altri no.
    await as(maniac); await tab('Ruolo'); await page.locator('.file').click(); await page.waitForTimeout(150); if (await page.getByRole('dialog').count()) problems.add('la scena del ruolo si ripete');
    await page.getByLabel('Vittima').selectOption({ label: victim }); await page.getByLabel('Luogo').fill('Cantina'); await tap('Invia la segnalazione'); await see('In attesa del Mastermind'); await check('segnalazione-inviata');
    await as(mate); await tab('Ruolo'); await page.locator('.file').click(); await tap('Lo so solo io'); await see('In attesa del Mastermind');
    await as(victim); await see('In vita');
    await as('Mastermind'); await tab('Delitti'); await see(`${maniac} segnala un delitto`); await check('mastermind-delitti'); await tap('Controlla e registra');
    if ((await page.getByLabel('Luogo, si scopre').inputValue()) !== 'Cantina') problems.add('i dati della segnalazione non arrivano nel modulo');
    await tap('Registra il delitto'); await check('conferma');
    await page.getByRole('dialog').getByRole('button', { name: 'Registra il delitto' }).click();
    await see(/Esce tra/);
    await as(victim); await see('Il Maniac ti ha trovato.'); await check('morte');
    await tap('Resta a guardare'); await see('Fantasma');
    await as('Mastermind'); await as(victim); await see('Fantasma'); if (await page.locator('.dead-screen').count()) problems.add('la scena della morte si ripete');
    await as(maniac); await never(`Hanno ucciso ${victim}`, 'il delitto trapela prima dell’annuncio');
    if (await page.locator('.town .gone').count()) problems.add('la morte trapela prima dell’annuncio');
    await as('Mastermind'); await tab('Delitti'); await tap('Pubblica ora');
    await never('segnala un delitto', 'la segnalazione registrata resta in elenco');
    await as(other, true); await event.waitFor(); if (!(await event.getByText('Ditelo al gatto.').count())) problems.add('mancano le ultime parole'); await check('notizia-delitto'); await pass(); await see(`Hanno ucciso ${victim}`); await see('Arma'); await never('Cantina', 'il luogo si vede nel bollettino'); await check('bollettino');
    await as('Mastermind'); await as(other, true); await page.waitForTimeout(150); if (await event.count()) problems.add('la scena si ripete');

    // Risposta alla Spia e messaggio.
    await as('Mastermind'); await tab('Messaggi'); await page.getByLabel('Risposta').fill('In cucina.'); await tap('Rispondi'); await see('In cucina.'); await check('mastermind-messaggi');

    // Pausa.
    await tap('Pausa'); await as(other); await see('Fermi tutti.'); await check('pausa');
    await as('Mastermind'); await tap('Riprendi'); await see(/^Pausa$/);

    // Tribunale: due richieste, seduta, voti, condanna, veto.
    for (const n of [other, spy]) { await as(n); await tab('Tribunale'); await tap('Chiedi il Tribunale'); await tap('Ritira la richiesta'); await tap('Chiedi il Tribunale'); await see('Ritira la richiesta'); }
    await as('Mastermind'); await tab('Tribunale'); await check('mastermind-tribunale'); await tap('Apri il Tribunale'); await see('Seduta in corso');
    let first = true;
    for (const n of [other, spy, judge]) {
      await as(n, true); if (first) { await event.waitFor(); await check('notizia-tribunale'); } await pass(); await see('Si vota!');
      if (first) await check('avviso-voto');
      await tap('Vai al voto');
      if (first) { if (!(await page.locator('.vote label', { hasText: maniac }).locator('.mark').count())) problems.add('il segno non si vede al voto'); await page.getByLabel(/Mostra a tutti/).selectOption({ index: 1 }); await tap('Mostra l’alibi'); await page.locator('.proofs li').waitFor(); }
      await page.locator('.vote label', { hasText: maniac }).click();
      if (first) await check('voto');
      first = false;
      await tap(`Conferma: ${maniac}`); await see('Hai votato');
      if (n === other) await check('votato');
    }
    await as('Mastermind'); await tab('Tribunale'); await check('mastermind-seduta'); await tap('Chiudi e conta'); await page.getByRole('dialog').getByRole('button', { name: 'Chiudi e conta' }).click();
    await see(`Condanna per ${maniac}`);
    await as(other); await tab('Tribunale'); await see(`Condanna per ${maniac}`); await check('verdetto');
    await as('Mastermind'); await tab('Tribunale'); await see('Veto del Giudice'); await check('mastermind-veto');
    await as(judge); await tab('Ruolo'); await page.locator('.file').click(); await tap('Lo so solo io'); await check('fascicolo-giudice'); await tap(`Salva ${maniac}`); await tap('Usa il veto'); await see('Veto usato');
    await as('Mastermind'); await tab('Tribunale'); await see('Annullato dal Giudice');

    // Blackout.
    let dark; for (const n of [maniac, mate]) { await as(n); await tab('Ruolo'); await page.locator('.file').click(); if (await page.getByRole('button', { name: 'Spegni la città' }).count()) { dark = n; break; } }
    if (!dark) problems.add('nessun Maniac ha il Blackout');
    await tap('Spegni la città'); await tap('Spegni tutto'); await event.waitFor(); await pass();
    await as(other, true); await event.waitFor(); await check('notizia-blackout'); await pass(); await tab('Chat'); await page.locator('.contact', { hasText: 'Generale' }).click(); await see(/la linea torna tra/); await check('chat-spenta');
    await tab('Partita'); await check('blackout');
    await as('Mastermind'); await check('mastermind-blackout'); await tap('Termina il Blackout'); await tap('Riaccendi la luce'); await page.locator('.dark-panel').waitFor({ state: 'detached' });
    await as(other); if (await page.locator('.stage.is-dark').count()) problems.add('il Blackout non finisce'); await tab('Tribunale'); await tap('Chiedi il Tribunale'); await see('Ritira la richiesta');
    await as('Mastermind');

    // Regole, Intelligence, colpi e fine.
    await tab('Regole'); await page.getByRole('switch', { name: /Coprifuoco/ }).click(); await page.getByLabel('Dalle').waitFor(); await check('mastermind-regole');
    await page.getByLabel('Attiva una regola').selectOption({ index: 1 }); await tap('Attiva'); await page.locator('.intel li').waitFor();
    await as(other, true); await event.waitFor(); await check('notizia-intelligence'); await pass(); await tab('Partita'); await page.locator('.orders li').waitFor(); await see('È appena intervenuta'); if (await page.getByRole('button', { name: 'Chiedi l’intervento' }).count()) problems.add('l’Intelligence si può chiedere prima di 24 ore'); await check('intelligence');
    await as('Mastermind');
    await tab('Regole'); await see('Resta attiva almeno'); if (await page.getByLabel(/Attiva una regola|Sostituiscila/).count()) problems.add('si può attivare una seconda regola');
    await tab('Delitti'); await see('Colpo dello Sceriffo'); await check('mastermind-colpo');
    await as(sheriff); await tab('Ruolo'); await page.locator('.file').click(); await tap('Lo so solo io'); await tap('Spara'); await see('Scegli a chi sparare.'); await page.getByLabel('Bersaglio').selectOption({ label: maniac }); await tap(`Spara a ${maniac}`); await see('Scrivi dove è successo.'); await page.getByLabel('Luogo dello sparo').fill('Terrazza'); await check('fascicolo-sceriffo'); await tap(`Spara a ${maniac}`); await page.getByRole('dialog').getByRole('button', { name: 'Spara' }).click(); await event.waitFor(); if (!(await event.getByText('Terrazza').count())) problems.add('lo sparo non dice il luogo'); await pass(); await see('Colpo sparato'); await check('colpo-sparato');
    await as('Mastermind'); await tab('Delitti'); await see('ha già sparato'); await see(/· Terrazza/);
    await as(other); await see(sheriff); await tab('Partita');
    await as('Mastermind'); await tab('Giocatori'); await page.locator('.people > li > button', { hasText: mate }).click();
    await page.getByRole('switch', { name: 'In vita' }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Elimina' }).click();
    await see('Nessun Maniac è vivo'); await check('fine-proposta'); await tap('Concludi: vincono i Superstiti'); await see('Hanno vinto i Superstiti');
    await as(other); await see('Vincono i Superstiti'); await check('fine');
    await page.getByRole('link', { name: 'Guarda la classifica' }).click(); await see('Tutti i punti'); await page.locator('.table summary').first().click(); await page.locator('.archive summary').first().click(); await check('classifica');
    if ((await page.locator('.archive > li').count()) !== 4) problems.add('la partita finita non è in archivio');
    await page.goto(`file://${file}#/gioco`);

    // Nuovi codici e azzeramento.
    await as('Mastermind'); await page.locator('.people > li > button').first().click(); await tap('Nuovo codice, link e QR'); await page.getByRole('dialog').getByRole('button', { name: 'Crea il codice' }).click();
    await see('Codici da consegnare'); await page.getByRole('button', { name: /^Mostra il QR di/ }).click(); await page.locator('.qr svg').waitFor(); await check('codici');
    const code = await page.locator('.codes code').first().innerText();
    const name = await page.locator('.codes b').first().innerText();
    await tab('Regole'); await tap('Azzera la partita');
    await page.getByLabel(/Scrivi “/).fill('murder maniac'); await tap('Azzera tutto'); await see('In preparazione');
    await tab('Giocatori'); await see('2. I ruoli'); await check('preparazione');
    await tab('Regole'); await tap('Esci'); await see('Chi va là?'); await check('login');
    await tap('Sono il Mastermind'); await page.getByLabel('Mostra la password').check(); await check('login-mastermind'); await tap('Sono un giocatore');
    await page.getByLabel('Il tuo nome').fill(name); await page.getByLabel(/Codice/).fill('111'); await tap('Entra'); await see('Nome o codice non corretti.');
    await page.getByLabel(/Codice/).fill(code); await tap('Entra'); await see('Manca poco');
  } catch (e) {
    problems.add(`interrotto: ${e.message.split('\n').slice(0, 14).join(' ')}`);
    if (shots) await page.screenshot({ path: path.join(shots, 'errore.png') });
  }
  await browser.close();
  console.log(problems.size ? [...problems].join('\n') : `Partita completata: ${screens} schermate controllate in 4 formati`);
  process.exit(problems.size ? 1 : 0);
})();
