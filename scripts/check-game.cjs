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
// FORMATI=0,1 e FORMATI=2,3 in due processi dimezzano l'attesa.
const pick = (process.env.FORMATI ?? '0,1,2,3').split(',').map(Number);
const FORMATS = [[320, 1], [390, 1], [1280, 1], [320, 2]].filter((_, i) => pick.includes(i));

(async () => {
  const demo = path.join(mkdtempSync(path.join(os.tmpdir(), 'mm-')), 'demo.html');
  await require('./build-demo.cjs')(demo);
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', timezoneId: 'Europe/Rome', locale: 'it' });
  page.setDefaultTimeout(5000);
  page.on('console', (m) => m.type() === 'error' && problems.add(`console: ${m.text()}`));
  page.on('pageerror', (e) => problems.add(`errore: ${e.message}`));
  await page.goto(`file://${demo}#/gioco`);
  await page.evaluate(axe);

  const check = async (name) => {
    screens++;
    for (const [width, zoom] of FORMATS) {
      await page.setViewportSize({ width, height: 844 });
      await page.evaluate((z) => (document.documentElement.style.fontSize = z > 1 ? '200%' : ''), zoom);
      // La barra si rimisura al fotogramma dopo.
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const found = await page.evaluate(async () => {
        const out = [];
        const video = document.querySelector('.video[open]');
        if (video && Math.round(video.getBoundingClientRect().width) !== innerWidth) out.push(`il video è largo ${video.getBoundingClientRect().width}`);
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
  const scenes = page.locator('dialog.event, dialog.clue-scene');
  const calm = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const pass = async () => { for (await calm(); await scenes.count(); await calm()) await scenes.first().getByRole('button', { name: /^(Continua|Ricevuto|Più tardi|Ho visto)$/ }).click(); };
  const photos = async () => { await calm(); while (await page.locator('.clue-scene').count()) { await tap('Ho visto'); await calm(); } };
  const as = async (name, keep = false) => {
    await page.locator('.demo-bar select').selectOption({ label: name });
    await page.locator(name === 'Mastermind' ? '.master' : '.game:not(.master), .moment').waitFor();
    if (!keep) await pass();
  };
  const bar = (name) => page.locator('.tabs').getByRole('button', { name }).click();
  // Nella schermata di chi gioca ogni sezione si raggiunge da Home, Profilo o Giocatori.
  const PLACES = { Partita: ['Home'], Ruolo: ['Profilo'], Chat: ['Giocatori'], Tribunale: ['Home', 'Tribunale'], Intelligence: ['Home', 'Intelligence'], Sospetti: ['Profilo', 'Sospetti'], Alibi: ['Profilo', 'Alibi'], Appunti: ['Profilo', 'Appunti'], 'Ultime parole': ['Profilo', 'Ultime parole'], Notifiche: ['Profilo', 'Impostazioni'] };
  const tab = async (name) => {
    if (await page.locator('.master').count()) return bar(name);
    const [first, then] = PLACES[name];
    await bar(first);
    if (then) await page.locator('.contact').filter({ has: page.getByText(then, { exact: true }) }).click();
  };
  const person = async (name) => { await bar('Giocatori'); await page.locator('.town button').filter({ has: page.getByText(name, { exact: true }) }).click(); };
  const tap = (name) => page.getByRole('button', { name, exact: true }).click();
  /** Il selettore interno: si apre e si tocca il nome, o la voce in quella posizione. */
  const choose = async (label, what) => {
    await page.getByRole('button').and(page.getByLabel(label)).click();
    const list = page.locator('.choice button');
    await (typeof what === 'number' ? list.nth(what) : list.filter({ has: page.getByText(what, { exact: true }) })).click();
    await page.locator('.choice').waitFor({ state: 'detached' });
  };
  const see = async (text) => { try { await page.locator('main').getByText(text).locator('visible=true').first().waitFor(); } catch { throw new Error(`non trovo: ${text}`); } };
  // I pannelli del Mastermind partono chiusi: si aprono dal titolo.
  const unfold = async (name) => { const b = page.locator('.fold', { hasText: name }).first(); if ((await b.getAttribute('aria-expanded')) !== 'true') await b.click(); };
  const file = async () => { await tab('Ruolo'); if (await page.locator('.file').count()) await page.locator('.file').click(); if (await page.getByRole('button', { name: 'Ricevuto' }).count()) await tap('Ricevuto'); await acts(); };
  // L'ordine degli attributi può cambiare, il disegno no.
  const face = (where, name) => (name ? page.locator(where).filter({ has: page.getByText(name, { exact: true }) }).locator('.portrait svg') : page.locator(`${where} svg`)).first().evaluate((e) => [...e.querySelectorAll('*')].map((x) => x.tagName + [...x.attributes].filter((a) => !/^(id|clip-path)$/.test(a.name)).map((a) => `${a.name}=${a.value}`).sort().join()).join());
  // Dopo un potere parte la sua scena.
  const acts = async () => { for (await calm(); await page.locator('dialog.act').count(); await calm()) await page.locator('dialog.act').first().getByRole('button', { name: 'Fatto' }).click(); };
  const sure = async (name) => {
    await page.getByRole('dialog').getByRole('button', { name, exact: true }).click();
    if (!/^(Proteggi|Concentrati|In stampa|Versa|Apri lo spioncino|Parla|Sabota|Indaga|Riesuma|Accetta il caso)$/.test(name)) return;
    await page.locator('dialog.act').waitFor(); await check(`scena-${name.toLowerCase().replace(/\W+/g, '-')}`); await acts();
  };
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
    const [doctor] = who('Medico'); const [digger] = who('Becchino'); const [press] = who('Giornalista'); const [seer] = who('Sensitiva'); const [cat] = who('Barista'); const [porter] = who('Portinaia'); const [lawyer] = who('Avvocato'); const [notary] = who('Notaio'); const [forger] = who('Falsario'); const [hunter] = who('Cacciatore'); const [voice] = who('Ventriloquo'); const [saboteur] = who('Sabotatore'); const [jester] = who('Giullare');
    await page.locator('.people button').first().click();
    await check('mastermind-giocatori');

    // Fascicoli: identici da chiusi, con complici solo per i Maniac.
    await as(maniac); await check('giocatore-partita');
    await tab('Ruolo'); await check('fascicolo-chiuso');
    await never('complici', 'il fascicolo chiuso rivela il ruolo');
    await page.locator('.file').click(); await page.getByRole('dialog').waitFor(); await check('scoperta-ruolo'); await tap('Ricevuto'); await see('I tuoi complici'); await see(mate); await check('fascicolo-maniac');
    await as(spy); await file(); if ((await page.locator('.panel', { hasText: 'Linea con il Mastermind' }).evaluate((e) => getComputedStyle(e).backgroundColor)) !== 'rgb(79, 211, 156)') problems.add('la linea non ha il colore della Spia');
    await page.getByLabel('La domanda di oggi').fill('Dov’era Bruno alle nove?'); await tap('Invia la domanda'); await see('In attesa di risposta.');
    await check('fascicolo-spia'); await tap('Guarda il video del ruolo'); await page.getByRole('dialog', { name: 'Video: La Spia' }).waitFor(); await check('video-ruolo'); for (const more = page.getByRole('button', { name: 'Scena successiva' }); !(await more.isDisabled());) await more.click(); await page.getByRole('button', { name: 'Chiudi il video' }).click(); await see('Guarda il video del ruolo');

    // Orientarsi: ruoli in partita, guida e avatar.
    await tab('Partita'); await check('adesso'); await bar('Profilo'); await check('io'); await tap('Ruoli in partita'); await page.locator('.page').waitFor(); if ((await page.locator('.role-list li').count()) !== 20) problems.add('non si vedono tutti i ruoli'); if (await page.locator('.page').getByText(new RegExp(`\\b(${Object.keys(roles).join('|')})\\b`)).count()) problems.add('l’elenco dei ruoli fa nomi'); await check('ruoli-in-partita'); await tap('Chiudi');
    await tap('Tutorial'); await page.locator('.video').waitFor(); await check('video-guida'); await tap('Chiudi il video'); await check('guida'); await tap('Chiudi');
    await tap('Cambia avatar'); for (const part of ['Cappello', 'Capelli', 'Occhi', 'Bocca', 'Vestiti']) { await tap(part); if ((await page.locator('.variants li').count()) < 20) problems.add(`${part}: meno di 20 varianti`); }
    await page.locator('.variants button').nth(6).click(); await page.getByRole('button', { name: 'Petrolio', exact: true }).click(); await check('avatar'); await tap('Sfondo'); if ((await page.locator('.swatches button').count()) !== 24) problems.add('mancano sfondi'); await page.getByRole('button', { name: 'Smeraldo', exact: true }).click(); await check('avatar-sfondo'); await tap('Viso'); await page.getByRole('button', { name: 'Miele', exact: true }).click(); const mine = await face('.mirror'); await tap('Salva'); await page.locator('.page').waitFor({ state: 'detached' });
    await as(judge); await tab('Chat'); if ((await face('.town li', spy)) !== mine) problems.add('gli altri non vedono l’avatar');
    await as('Mastermind'); if ((await face('.people > li', spy)) !== mine) problems.add('il Mastermind non vede l’avatar');

    // Spaventi: arrivano solo alla vittima, una volta, e poi c'è da aspettare.
    await as(maniac); await file(); await tap('Spaventa qualcuno'); if ((await page.locator('.scare-list li').count()) !== 10) problems.add('gli Spaventi non sono dieci');
    for (const [i, b] of (await page.getByRole('button', { name: /^Prova / }).all()).entries()) { await b.click(); await page.locator('.scare').waitFor(); if (shots) await page.screenshot({ path: path.join(shots, `spavento-${i}.png`) }); if (i === 7) await check('spavento'); await page.locator('.scare .btn').click(); }
    await choose('Chi vuoi spaventare', judge); await check('spaventi'); await page.getByRole('button', { name: /^Manda / }).first().click(); await see(/consegnato/); await see(/^Tra /);
    await as(spy, true); await page.waitForTimeout(150); if (await page.locator('.scare, .false-alarm').count()) problems.add('lo spavento arriva alla persona sbagliata');
    await as(judge, true); await page.locator('.false-alarm').waitFor(); if (await page.locator('.scare').count()) problems.add('lo spavento non aspetta che si tocchi l’avviso'); await check('falso-avviso'); await page.locator('.false-alarm button').click(); await page.locator('.scare').waitFor(); await page.locator('.scare .btn').click(); await as(spy); await as(judge, true); await page.waitForTimeout(150); if (await page.locator('.scare, .false-alarm').count()) problems.add('lo spavento si ripete');

    // I poteri nuovi.
    await as(doctor); await file(); await choose('Chi proteggi', cat); await tap(`Proteggi ${cat}`); await sure('Proteggi'); await see(/Stai proteggendo/); await check('fascicolo-medico');
    await as(seer); await file(); await choose('La prima persona', maniac); await choose('La seconda persona', mate); await tap('Senti il legame'); await sure('Concentrati'); await see(/stessa fazione/); await check('fascicolo-sensitiva');
    await as(press); await file(); await page.getByLabel('Il tuo articolo').fill('Qualcuno mente sulla notte.'); await tap('Pubblica senza firma'); await sure('In stampa'); await see(/La prossima edizione tra/); await see(/Nessun delitto su cui indagare/); await check('fascicolo-giornalista');
    await as(cat); await file(); await choose('A chi offri da bere', mate); await tap(`Offri da bere a ${mate}`); await sure('Versa'); await see(/Hai offerto da bere/); await check('fascicolo-barista');
    await as(porter); await file(); await choose('Chi tieni d’occhio', maniac); await tap(`Tieni d’occhio ${maniac}`); await sure('Apri lo spioncino'); await see(/ancora niente/);
    await as(notary); await file(); await see('Lascia un testamento');
    await as(lawyer); await file(); await see(/Il Tribunale è chiuso/); await check('fascicolo-avvocato');
    await as(hunter); await file(); await page.locator('.prey b').waitFor(); await check('fascicolo-cacciatore');
    await as(forger); await file(); await page.getByRole('switch', { name: /Bollettino falso/ }).click(); await page.getByLabel('Ora falsa').waitFor(); await check('fascicolo-falsario');
    await as(voice); await file(); await see('I tuoi complici'); await choose('Di chi rubi la voce', digger); await page.getByLabel('Cosa gli fai dire').fill('Sono stato io.'); await check('fascicolo-ventriloquo'); await tap(`Parla come ${digger}`); await sure('Parla'); await see(/^Pronto tra/);
    await as('Mastermind'); await tab('Messaggi'); await page.locator('.contact', { hasText: 'Generale' }).click(); await see(new RegExp(`Scritto da ${voice}`));
    await as(saboteur); await file(); await choose('Chi saboti', doctor); await tap(`Sabota ${doctor}`); await sure('Sabota'); await see(/^Pronto tra/);
    await as(doctor); await file(); await see('Il tuo potere è fuori uso'); await check('sabotato');
    await as(jester); await file(); await see('Neutrale'); await check('fascicolo-giullare');

    // Appunti: salvati anche cambiando subito scheda.
    await as(spy); await tab('Notifiche'); await see('Sparo'); await check('impostazioni'); await tab('Appunti'); await page.getByLabel(/Alibi/).fill('Bruno mente'); await tab('Partita');
    await tab('Appunti'); await page.waitForTimeout(300); await tab('Partita'); await tab('Appunti');
    if ((await page.getByLabel(/Alibi/).inputValue()) !== 'Bruno mente') problems.add('gli appunti si perdono cambiando scheda');
    await check('appunti');

    // Taccuino, alibi, ultime parole e chat.
    await as(other); await tab('Sospetti');
    await page.getByRole('group', { name: maniac }).getByRole('button', { name: 'Sospetto' }).click(); await page.locator('.mugshot.is-sospetto').waitFor(); if ((await page.locator('.judged li.is-sospetto b').innerText()) !== '1') problems.add('il conto dei sospetti non torna'); await check('sospetti'); await person(maniac); if ((await page.getByRole('button', { name: 'Sospetto' }).getAttribute('aria-pressed')) !== 'true') problems.add('il sospetto non si ritrova sulla persona'); await check('persona');
    await page.getByRole('button', { name: 'Indietro' }).click(); await page.locator('.town').waitFor(); await tab('Alibi');
    await page.getByLabel('Dove sei adesso?').fill('Terrazza'); await page.locator('.chip', { hasText: spy }).click(); await tap('Salva l’alibi'); await see(`con ${spy}`); await check('taccuino');
    await as(victim); await tab('Ultime parole'); await page.getByLabel(/La tua frase/).fill('Ditelo al gatto.'); await tap('Salva'); await see('Pronte');
    await as(other); await tab('Chat'); await check('contatti'); await page.locator('.contact', { hasText: 'Canale segreto' }).click(); await see('Accesso negato'); await check('canale-negato'); await page.getByLabel('Torna ai contatti').click(); await page.locator('.contact', { hasText: 'Generale' }).click(); await page.getByLabel('Messaggio').fill('Chi ha spento la musica?'); await tap('Invia'); await see('Chi ha spento la musica?');
    await as('Mastermind'); await tab('Messaggi'); await page.locator('.contact', { hasText: 'Generale' }).click(); await page.getByRole('textbox', { name: 'Messaggio' }).first().fill('Buona fortuna a tutti.'); await tap('Invia'); await see('Buona fortuna a tutti.');
    await as(other); await tab('Chat'); await see('Buona fortuna a tutti.'); await tab('Partita'); await see('Un messaggio nuovo'); await tab('Chat'); if ((await page.locator('.contact em').count()) !== 1) problems.add('manca il numero dei messaggi da leggere'); await page.locator('.contact', { hasText: 'Generale' }).click(); await check('chat');
    await person(spy); await tap('Scrivi Vi leggete solo voi due'); await page.getByLabel('Messaggio').fill('Ci vediamo in terrazza.'); await tap('Invia'); await see('Ci vediamo in terrazza.');
    await as(judge); await tab('Chat'); await never('terrazza', 'un messaggio privato si vede ad altri');
    await as(spy); await tab('Chat'); if ((await page.locator('.town em').count()) !== 1) problems.add('manca l’avviso sulla persona che scrive'); await tab('Partita'); await page.locator('.contact', { hasText: other }).click(); await see('Ci vediamo in terrazza.'); await check('chat-privata'); await page.goBack(); await see('Attività');
    await as(mate); await tab('Chat'); await page.locator('.contact', { hasText: 'Canale segreto' }).click(); await page.getByLabel('Messaggio').fill('Stanotte tocca a te.'); await tap('Invia'); await see('Stanotte tocca a te.');
    await as(maniac); await tab('Chat'); await never('Stanotte', 'il canale segreto si legge dai contatti'); await tab('Ruolo'); await page.locator('.file').click(); await tap('Apri il canale segreto: 1 da leggere'); await see('Stanotte tocca a te.'); await check('canale-segreto');

    // Delitto con ritardo: la vittima lo sa, gli altri no.
    await as(maniac); await tab('Ruolo'); await page.locator('.file').click(); await page.waitForTimeout(150); if (await page.getByRole('dialog').count()) problems.add('la scena del ruolo si ripete');
    await choose('Vittima', victim); await page.getByLabel('Luogo').fill('Cantina'); await tap('Invia la segnalazione'); await see('In attesa del Mastermind'); await check('segnalazione-inviata');
    await as(mate); await tab('Ruolo'); await page.locator('.file').click(); await tap('Ricevuto'); await see('In attesa del Mastermind');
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
    await tab('Chat'); if (await page.locator('.town .gone').count()) problems.add('la morte trapela prima dell’annuncio');
    await as('Mastermind'); await tab('Delitti'); await tap('Pubblica ora');
    await never('segnala un delitto', 'la segnalazione registrata resta in elenco');
    await as(other, true); await photos(); await event.waitFor(); if (!(await event.getByText('Ditelo al gatto.').count())) problems.add('mancano le ultime parole'); await check('notizia-delitto'); await pass(); await see(`Hanno ucciso ${victim}`); await see('Arma'); await never('Cantina', 'il luogo si vede nel bollettino'); await check('bollettino');
    await as('Mastermind'); await as(other, true); await page.waitForTimeout(150); if (await event.count()) problems.add('la scena si ripete');

    // La Portinaia ha visto muoversi il Maniac, il Giornalista trova il luogo.
    await as(porter); await file(); await see(/si muove/); await check('fascicolo-portinaia');
    await as(press); await file(); await choose('Il delitto', victim); await tap('Vai sul posto'); await sure('Indaga'); await see(/è successo qui, Cantina/); await check('inchiesta');

    // La linea privata con il Mastermind.
    await as(other); await tab('Chat'); await page.locator('.contact', { hasText: 'Mastermind' }).last().click(); await page.getByLabel('Messaggio').fill('Domani arrivo tardi.'); await tap('Invia'); await see('Domani arrivo tardi.'); await check('chat-mastermind');
    await as(spy); await tab('Chat'); await never('arrivo tardi', 'la chat con il Mastermind si vede ad altri');
    await as('Mastermind'); await tab('Messaggi'); await page.locator('.write-to summary').click(); await check('mastermind-contatti'); await page.locator('.contact', { hasText: 'Domani arrivo tardi.' }).click(); await page.getByRole('textbox', { name: 'Messaggio' }).first().fill('Va bene, ti aspettiamo.'); await tap('Invia'); await see('Va bene, ti aspettiamo.'); await tap('Pausa');
    await as(other); await see('Fermi tutti.'); await check('pausa'); await tap('Scrivi al Mastermind: 1 da leggere'); await see('Va bene, ti aspettiamo.'); await check('chat-in-pausa');
    await as('Mastermind'); await tap('Riprendi');
    // Risposta alla Spia e messaggio.
    await as('Mastermind'); await tab('Messaggi'); await page.getByLabel('Risposta').fill('In cucina.'); await tap('Rispondi'); await see('In cucina.'); await check('mastermind-messaggi');
    await page.locator('input[type=file][aria-label="Foto indizio"]').setInputFiles(path.join(__dirname, '..', 'public', 'icon-512.png')); await page.locator('.photo-field img').waitFor(); await page.getByRole('textbox', { name: 'Messaggio' }).last().fill('Guardate bene.'); await tap('Invia la notifica'); await page.locator('.letters img').waitFor(); await check('mastermind-foto');
    await as(other, true); await page.locator('.clue-scene img').waitFor(); await check('foto-indizio'); await tap('Ho visto'); await see('Dal Mastermind');
    await page.getByRole('button', { name: /^Sotto shock/ }).first().click(); await page.locator('.reactions [aria-pressed=true]').waitFor(); await page.getByRole('button', { name: 'Scegli un’altra emoji' }).first().click(); await page.locator('.emoji-grid').waitFor(); await check('scegli-emoji'); await page.locator('.emoji-input').fill('ciao'); await see('Serve una sola emoji'); await page.locator('.emoji-input').fill('🎃'); await page.getByRole('button', { name: 'Reazione 🎃: 1' }).waitFor(); await page.locator('.reactions').first().scrollIntoViewIfNeeded(); await check('reazioni');
    // Un errore si annulla.
    await as('Mastermind'); await tab('Messaggi'); await unfold('Bollettino per tutti'); await page.getByLabel('Titolo').fill('Tutto sbagliato'); await page.getByLabel(/^Testo/).fill('Ops.'); await page.locator('.panel', { hasText: 'Bollettino per tutti' }).locator('button.btn').click(); await page.locator('.undo').waitFor(); await check('annulla'); await page.locator('.undo button').click(); await sure('Annulla la mossa');
    await as(other); await never('Tutto sbagliato', 'l’annullamento non funziona');
    // Un delitto contro chi è protetto fallisce.
    await as('Mastermind'); await tab('Delitti'); await choose('Vittima', cat); await see(/protetta dal Medico/); await page.getByLabel('Luogo, si scopre').fill('Soffitta'); await choose('Il bollettino esce', 0); await tap('Registra il delitto'); await sure('Registra il delitto');
    await as(cat, true); await photos(); await event.waitFor(); await check('salvo'); await pass(); await see('In vita');
    // Fantasma: scommette. Becchino: scopre.
    await as(victim); await see('La gara dei fantasmi'); await page.getByRole('button').and(page.getByLabel(mate)).click(); await check('scelta-ruolo'); await page.locator('.choice button').nth(1).click(); await see(/^1 su /); await check('scommessa');
    await as(digger); await file(); await choose('Chi riesumi', victim); await tap(`Scopri chi era ${victim}`); await sure('Riesuma'); await see(new RegExp(`${victim} era`));
    await as('Mastermind'); await tab('Messaggi');

    // Pausa.
    await tap('Pausa'); await as(other); await see('Fermi tutti.'); await check('pausa');
    await as('Mastermind'); await tap('Riprendi'); await see(/^Pausa$/);

    // Tribunale: due richieste, seduta, voti, condanna, veto.
    for (const n of [other, spy]) { await as(n); await tab('Tribunale'); await tap('Chiedi il Tribunale'); await tap('Ritira la richiesta'); await tap('Chiedi il Tribunale'); await see('Ritira la richiesta'); }
    await as('Mastermind'); await tab('Tribunale'); await check('mastermind-tribunale'); await tap('Apri il Tribunale'); await see('Seduta in corso');
    await as(lawyer); await file(); await choose('Chi difendi', other); await tap(`Difendi ${other}`); await sure('Accetta il caso'); await see(/In questa seduta difendi/);
    let first = true;
    for (const n of [other, spy, judge]) {
      await as(n, true); await photos(); if (first) { await event.waitFor(); await check('notizia-tribunale'); } await pass(); await see('Si vota!');
      if (first) await check('avviso-voto');
      await tap('Vai al voto');
      if (first) { if (!(await page.locator('.vote label', { hasText: maniac }).locator('.mark').count())) problems.add('il segno non si vede al voto'); await choose(/Mostra a tutti/, 0); await tap('Mostra l’alibi'); await page.locator('.proofs li').waitFor(); }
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
    await as(judge); await tab('Ruolo'); await page.locator('.file').click(); await tap('Ricevuto'); await check('fascicolo-giudice'); await tap(`Salva ${maniac}`); await tap('Usa il veto'); await see('Veto usato');
    await as('Mastermind'); await tab('Tribunale'); await see('Annullato dal Giudice');

    // Blackout.
    let dark; for (const n of [maniac, mate]) { await as(n); await tab('Ruolo'); await page.locator('.file').click(); if (await page.getByRole('button', { name: 'Spegni la città' }).count()) { dark = n; break; } }
    if (!dark) problems.add('nessun Maniac ha il Blackout');
    await tap('Spegni la città'); await tap('Spegni tutto'); await event.waitFor(); await pass();
    await as(other, true); await photos(); await event.waitFor(); await check('notizia-blackout'); await pass(); await tab('Chat'); await page.locator('.contact', { hasText: 'Generale' }).click(); await see(/la linea torna tra/); await check('chat-spenta');
    await tab('Partita'); await check('blackout');
    await as('Mastermind'); await check('mastermind-blackout'); await tap('Termina il Blackout'); await tap('Riaccendi la luce'); await page.locator('.dark-panel').waitFor({ state: 'detached' });
    await as(other); if (await page.locator('.stage.is-dark').count()) problems.add('il Blackout non finisce'); await tab('Tribunale'); await tap('Chiedi il Tribunale'); await see('Ritira la richiesta');
    await as('Mastermind');

    // Regole, Intelligence, colpi e fine.
    await tab('Regole'); await unfold('Regole della partita'); await page.getByRole('switch', { name: /Coprifuoco/ }).click(); await page.getByText('Dalle', { exact: true }).waitFor(); await check('mastermind-regole');
    await choose('Attiva una regola', 'Legge Marziale'); await tap('Attiva'); await page.locator('.agency .orders li').waitFor(); if ((await page.locator('.agency').evaluate((e) => getComputedStyle(e).backgroundColor)) !== 'rgb(7, 24, 18)') problems.add('Intelligence del Mastermind di un altro colore');
    await as(other, true); await photos(); await event.waitFor(); await check('notizia-intelligence'); await pass(); await tab('Intelligence'); await page.locator('.orders li').waitFor(); await see('È appena intervenuta'); if (await page.getByRole('button', { name: 'Chiedi l’intervento' }).count()) problems.add('l’Intelligence si può chiedere prima di 24 ore'); await check('intelligence');
    // Con la Legge Marziale il modulo è in Home, uguale per tutti.
    await tab('Partita'); await page.locator('.contact').filter({ has: page.getByText('Segnala un delitto', { exact: true }) }).click(); await see('Invia la segnalazione'); await check('legge-marziale');
    await as('Mastermind');
    await tab('Regole'); await see('Resta attiva almeno'); if (await page.getByLabel(/Attiva una regola|Sostituiscila/).count()) problems.add('si può attivare una seconda regola');
    await tab('Delitti'); await see('Colpo dello Sceriffo'); await check('mastermind-colpo');
    await as(sheriff); await tab('Ruolo'); await page.locator('.file').click(); await tap('Ricevuto'); await tap('Spara'); await see('Scegli a chi sparare.'); await choose('Bersaglio', maniac); await page.locator('#shot-time').click(); await check('data-e-ora'); await tap('Ore: indietro'); await tap('Va bene'); await tap(`Spara a ${maniac}`); await see('Scrivi dove è successo.'); await page.getByLabel('Luogo dello sparo').fill('Terrazza'); await check('fascicolo-sceriffo'); await tap(`Spara a ${maniac}`); await page.getByRole('dialog').getByRole('button', { name: 'Spara' }).click(); await see(/Nessuno muore finché/); await check('colpo-in-attesa');
    await as('Mastermind'); await tab('Delitti'); await see(`${sheriff} vuole sparare`); await check('mastermind-conferma-colpo'); await tap('Conferma il colpo'); await page.getByRole('dialog').getByRole('button', { name: 'Conferma il colpo' }).click(); await see('ha già sparato');
    await as(sheriff, true); await event.waitFor(); if (!(await event.getByText('Terrazza').count())) problems.add('lo sparo non dice il luogo'); await pass(); await file(); await see('Colpo sparato'); await check('colpo-sparato');
    await as('Mastermind'); await tab('Delitti'); await see('ha già sparato'); await see(/· Terrazza/);
    await as(other); await see(sheriff); await tab('Partita');
    await as('Mastermind'); await tab('Giocatori'); for (const n of [mate, voice, saboteur, forger]) {
      await page.locator('.people > li > button').filter({ has: page.getByText(n, { exact: true }) }).click();
      await page.getByRole('switch', { name: 'In vita' }).click(); await sure('Elimina'); await page.locator('.people > .gone').filter({ has: page.getByText(n, { exact: true }) }).waitFor(); await page.locator('.people > li > button').filter({ has: page.getByText(n, { exact: true }) }).click();
    }
    await see('Nessun Maniac è vivo'); await check('fine-proposta'); await tap('Concludi: vincono i Superstiti'); await see('Hanno vinto i Superstiti');
    await as(other); await see('Vincono i Superstiti'); await see('Premi finali'); await see('Chi era chi'); await check('fine');
    await page.locator('.film-poster').click(); const film = page.getByRole('dialog', { name: 'Video: Il film della partita' }); await film.waitFor(); let told = '';
    for (let i = 0; i < 60; i++) { const text = await film.locator('.video-text .sr').innerText(); told += text; await check(`film-${text.split(/[\s,:]/).slice(0, 2).join('-').toLowerCase()}`); const more = film.getByRole('button', { name: 'Scena successiva' }); if (await more.isDisabled()) break; await more.click(); }
    for (const t of ['sorteggio', maniac, 'Blackout', 'Momenti migliori', 'Vincono i Superstiti']) if (!told.includes(t)) problems.add(`nel film manca: ${t}`);
    await page.keyboard.press('Escape'); await film.waitFor({ state: 'detached' });
    await page.getByRole('link', { name: 'Guarda la classifica' }).click(); await see('Tutti i punti'); await page.locator('.table summary').first().click(); await page.locator('.archive summary').first().click(); await check('classifica');
    if ((await page.locator('.archive > li').count()) !== 4) problems.add('la partita finita non è in archivio');
    // In home il film resta, anche a chi non gioca.
    await page.goto(`file://${demo}#/`); await page.locator('.vault .reel').first().waitFor(); if ((await page.locator('.vault .reel').count()) !== 4) problems.add('in home mancano dei film');
    await page.locator('.vault').scrollIntoViewIfNeeded(); await check('archivio'); await page.locator('.vault .reel').first().click(); await see('La partita in numeri'); await check('archivio-partita'); await page.locator('dialog .film-poster').click(); const old = page.getByRole('dialog', { name: /^Video: Partita del/ }); await old.waitFor(); await check('archivio-film');
    for (const more = old.getByRole('button', { name: 'Scena successiva' }); !(await more.isDisabled());) await more.click(); if (!(await old.locator('.video-text .sr').innerText()).startsWith('Fine.')) problems.add('il film in archivio non è quello giusto'); await old.getByRole('button', { name: 'Chiudi il video' }).click(); await old.waitFor({ state: 'detached' });
    await page.goto(`file://${demo}#/gioco`);

    // Nuovi codici e azzeramento.
    await as('Mastermind'); await page.locator('.people > li > button').first().click(); await tap('Nuovo codice, link e QR'); await page.getByRole('dialog').getByRole('button', { name: 'Crea il codice' }).click();
    await see('Codici da consegnare'); await page.getByRole('button', { name: /^Mostra il QR di/ }).click(); await page.locator('.qr svg').waitFor(); await check('codici');
    const code = await page.locator('.codes code').first().innerText();
    const name = await page.locator('.codes b').first().innerText();
    await tab('Giocatori'); await tap('Gioca di nuovo'); await sure('Ricomincia'); await page.waitForFunction(() => !document.querySelector('.people > .gone') && !document.querySelector('.film')); await tab('Regole'); await unfold('Archivio Partite'); await page.locator('.reel').first().click(); await page.getByLabel('Titolo').fill('Notte in villa'); await tap('Salva'); await page.getByRole('heading', { name: 'Notte in villa' }).waitFor(); await page.getByRole('switch', { name: 'Si vede in home' }).click(); await page.locator('dialog[open] .switch[aria-checked=false]').waitFor(); await check('archivio-modifica'); await page.keyboard.press('Escape'); await page.locator('.reel.is-hidden').waitFor(); await unfold('Chiudere'); await page.getByRole('button', { name: 'Ricomincia la partita' }).waitFor(); await check('ricominciata');
    await tap('Azzera la partita');
    await page.getByLabel(/Scrivi “/).fill('murder maniac'); await tap('Azzera tutto'); await see('In preparazione');
    await tab('Giocatori'); await see('2. I ruoli'); await tap('Proponi altri ruoli'); await page.getByRole('button', { name: 'Mescola e assegna' }).waitFor(); await check('preparazione');
    await tab('Regole'); await unfold('Chiudere'); await tap('Esci'); await see('Chi va là?'); await check('login');
    await tap('Sono il Mastermind'); await page.getByLabel('Mostra la password').check(); await check('login-mastermind'); await tap('Sono un giocatore');
    await page.getByLabel('Il tuo nome').fill(name); await page.getByLabel(/Codice/).fill('111'); await tap('Entra'); await see('Nome o codice non corretti.');
    await page.getByLabel(/Codice/).fill(code); await tap('Entra'); await see('Manca poco');
  } catch (e) {
    problems.add(`interrotto: ${e.message.split('\n').slice(0, 14).join(' ')}`);
    if (shots) await page.screenshot({ path: path.join(shots, 'errore.png') });
  }
  await browser.close();
  console.log(problems.size ? [...problems].join('\n') : `Partita completata: ${screens} schermate controllate in ${FORMATS.length} formati`);
  process.exit(problems.size ? 1 : 0);
})();
