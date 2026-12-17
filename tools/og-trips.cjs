// Makes og/<o>-<d>.jpg, the link preview of a shared trip, for every pair of stations.
// Needs the page served locally and puppeteer-core, which drives the Edge already on Windows:
//   python -m http.server 4180              (from the repo)
//   npm i puppeteer-core                    (anywhere; point NODE_PATH at its node_modules)
//   node tools/og-trips.cjs [from-index]    (from the repo; or a pair such as 22-17 for one test card)
// Run it again only when the stations, their positions or og-trip.html change.
const fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const OUT = path.join(__dirname, '..', 'og');
const N = 23;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: EDGE, headless: true,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.goto('http://localhost:4180/og-trip.html', { waitUntil: 'networkidle0' });
  const arg = process.argv[2] || '0', one = arg.includes('-') ? arg.split('-').map(Number) : null;
  for (let o = one ? one[0] : +arg; o < N; o++) for (let d = 0; d < N; d++) {
    if (o === d || (one && (o !== one[0] || d !== one[1]))) continue;
    await page.evaluate((o, d) => window.drawTrip(o, d), o, d);
    await page.screenshot({ path: path.join(OUT, `${o}-${d}.jpg`), type: 'jpeg', quality: 80 });
    process.stdout.write(`${o}-${d} `);
    if (one) break;
  }
  await browser.close();
  console.log('\ndone');
})().catch(e => { console.error(e); process.exit(1); });
