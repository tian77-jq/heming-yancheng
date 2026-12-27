const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const remoteMap = JSON.parse(read('scripts/remote-map.json'));
const uploadMap = JSON.parse(read('scripts/upload-map.json'));
const manifest = JSON.parse(read('scripts/asset-list.json'));

let data = read('data.js');
let app = read('app.js');
let css = read('styles.css');
let html = read('index.html');

// 1) remote gallery images -> local downloaded copies
for (const [url, rel] of Object.entries(remoteMap)) {
  const hosted = uploadMap[rel];
  if (!hosted) throw new Error('missing upload for ' + rel);
  data = data.split(url).join(hosted);
  app = app.split(url).join(hosted);
}
// 2) local asset paths -> hosted URLs
let replaced = 0;
for (const rel of manifest) {
  const hosted = uploadMap[rel];
  if (!hosted) throw new Error('missing upload for ' + rel);
  const needle = rel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(needle, 'g');
  const bd = data; data = data.replace(re, hosted); if (data !== bd) replaced++;
  const ba = app; app = app.replace(re, hosted); if (app !== ba) replaced++;
  const bc = css; css = css.replace(re, hosted); if (css !== bc) replaced++;
  const bh = html; html = html.replace(re, hosted); if (html !== bh) replaced++;
}
const safe = (s) => s.replace(/<\/script/gi, '<\\/script');
data = safe(data);
app = safe(app);

html = html.replace('<link rel="stylesheet" href="styles.css">', '<style>\n' + css + '\n</style>');
html = html.replace('<script src="data.js"></script>\n  <script src="app.js"></script>', '<script>\n' + data + '\n</script>\n  <script>\n' + app + '\n</script>');
if (html.includes('src="data.js"') || html.includes('src="app.js"') || html.includes('href="styles.css"')) throw new Error('inline replacement failed');

const leftovers = (html.match(/assets\/[A-Za-z0-9_\-./]+/g) || []).slice(0, 10);
const remoteLeft = (html.match(/https:\/\/aka\.doubaocdn\.com\/l\/[A-Za-z0-9]+/g) || []).slice(0, 10);
const hostedCount = new Set(html.match(/https:\/\/media\.doubao\.com\/space\/api\/box\/stream\/download\/all_by_mount_point\/[A-Za-z0-9]+/g) || []).size;
const outDir = path.join(ROOT, 'dist');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'index.html');
fs.writeFileSync(outFile, html);
console.log(JSON.stringify({
  outFile,
  sizeKB: Math.round(fs.statSync(outFile).size / 1024),
  hostedImageUrls: hostedCount,
  localLeftovers: leftovers,
  remoteLeftovers: remoteLeft,
  inlineStyles: html.includes('<style>'),
  inlineScripts: (html.match(/<script>/g) || []).length
}, null, 2));