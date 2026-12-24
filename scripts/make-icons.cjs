// Ridisegna le icone dell'app. Uso: node scripts/make-icons.cjs
const { chromium } = require('playwright');
const path = require('node:path');
const HOOD = 'M17 4Q28 14 26 32H6Q4 14 17 4Z';
const EYES = 'M14.500 21Q10 18 7.500 15Q7.500 23 11 23T14.500 21ZM17.500 21Q22 18 24.500 15Q24.500 23 21 23T17.500 21Z';
const GRIN = 'M9 25.500l2.300 1.600 2-1.800 2.200 2 2.200-2 2.200 1.800 2.600-1.600Q21 31 16 31T9 25.500Z';
const art = (scale) => `<g transform="translate(16 32) scale(${scale}) translate(-16 -32)"><path d="${HOOD}" fill="#150f0e"/><path d="${EYES}${GRIN}" fill="#fdf1e0"/></g>`;
const icons = {
  'icon-192': [192, `<rect width="32" height="32" rx="7" fill="#cb1428"/>${art(0.94)}`],
  'icon-512': [512, `<rect width="32" height="32" rx="7" fill="#cb1428"/>${art(0.94)}`],
  'icon-maskable': [512, `<rect width="32" height="32" fill="#cb1428"/>${art(0.8)}`],
  'apple-touch-icon': [180, `<rect width="32" height="32" fill="#cb1428"/>${art(0.94)}`],
  badge: [96, `<path d="${HOOD}${EYES}" fill="#fff" fill-rule="evenodd"/>`],
};
(async () => {
  const browser = await chromium.launch();
  for (const [name, [size, svg]] of Object.entries(icons)) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32" style="display:block">${svg}</svg>`);
    await page.screenshot({ path: path.join(__dirname, '../public', `${name}.png`), omitBackground: true });
  }
  await browser.close();
})();
