// Crea la demo in un solo file HTML, da aprire senza server. Uso: node scripts/build-demo.cjs <file.html>
const { writeFileSync } = require('node:fs');
const path = require('node:path');

module.exports = async (file) => {
  process.env.VITE_DEMO = '1';
  const { build } = await import('vite');
  const { output } = await build({
    root: path.join(__dirname, '..'), logLevel: 'error',
    build: { write: false, assetsInlineLimit: 1e8, cssCodeSplit: false, rollupOptions: { output: { codeSplitting: false } } },
  });
  const all = Array.isArray(output) ? output : [output];
  const js = all.filter((o) => o.type === 'chunk').map((o) => o.code);
  if (js.length !== 1) throw new Error(`Attesa una sola parte di codice, trovate ${js.length}`);
  const css = all.filter((o) => o.fileName.endsWith('.css')).map((o) => o.source).join('\n');
  let html = String(all.find((o) => o.fileName === 'index.html').source);
  html = html.replace(/<script type="module"[^>]*><\/script>/, '').replace(/<link rel="(stylesheet|icon|modulepreload)"[^>]*>/g, '');
  html = html.replace('</head>', () => `<style>${css}</style></head>`).replace('</body>', () => `<script type="module">${js[0].replaceAll('</script', '<\\/script')}</script></body>`);
  writeFileSync(file, html);
};
if (require.main === module) module.exports(path.resolve(process.argv[2])).catch((e) => { console.error(e); process.exit(1); });
