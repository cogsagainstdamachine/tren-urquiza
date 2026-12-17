// Makes og/<o>-<d>.jpg, the link preview of a shared trip, for every pair of stations,
// from og-trip.html. Run it again only when the stations, their positions or that page change.
// Needs the repo served on port 4180, puppeteer-core and a headless Chrome:
//   npm i puppeteer-core                                         (anywhere; NODE_PATH = its node_modules)
//   npx @puppeteer/browsers install chrome-headless-shell@stable (CHROME = the .exe it prints)
//   node tools/og-trips.cjs            all 506 cards
//   node tools/og-trips.cjs 22-17      one card, to check the design
const fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const OUT = path.join(__dirname, '..', 'og');
const N = 23;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const one = (process.argv[2] || '').includes('-') ? process.argv[2].split('-').map(Number) : null;
  const pairs = [];
  for (let o = 0; o < N; o++) for (let d = 0; d < N; d++) if (o !== d) pairs.push([o, d]);
  const todo = one ? [one] : pairs;

  const browser = await puppeteer.launch({ executablePath: process.env.CHROME, headless: 'shell',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.goto('http://localhost:4180/og-trip.html', { waitUntil: 'load' });
  for (const [o, d] of todo) {
    const url = await page.evaluate(async (o, d) => {
      await drawTrip(o, d);
      const blob = await compose(o, d);
      return await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
    }, o, d);
    fs.writeFileSync(path.join(OUT, `${o}-${d}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    process.stdout.write(`${o}-${d} `);
  }
  await browser.close();
  console.log(`\n${todo.length} card(s) in og/`);
})().catch(e => { console.error(e); process.exit(1); });
