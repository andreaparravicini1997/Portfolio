// Builds the website data and web-sized images from the Photos/ folder.
// Usage:  npm run build
//
// 1. Every subfolder of Photos/ becomes a "place" (Namibia, Peru, ...).
// 2. New folders / photos are added automatically to content/places.json,
//    where you can write captions, tags and map coordinates.
// 3. Each photo is resized to web versions (max 2000px) in docs/img/.
//    Originals are NEVER copied to the website.
// 4. Camera, lens and settings are read from the photo's EXIF data.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import exifr from 'exifr';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'Photos');
const OUT = path.join(ROOT, 'docs');
const PLACES_FILE = path.join(ROOT, 'content', 'places.json');
const SITE_FILE = path.join(ROOT, 'content', 'site.json');
const SIZES = { full: 2000, thumb: 900 };
const IMG_EXT = /\.(jpe?g|png|tiff?|webp)$/i;

const slugify = (s) =>
  s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/(\.(jpe?g|png|tiff?|webp))+$/i, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function readJSON(f, def) {
  if (!fs.existsSync(f)) return def;
  const text = fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '');
  try {
    return JSON.parse(text);
  } catch (err) {
    // friendly message: which file, which line, what to look for
    const pos = Number((/position (\d+)/.exec(err.message) || [])[1]);
    const line = Number.isFinite(pos) ? text.slice(0, pos).split('\n').length : null;
    const name = path.relative(ROOT, f);
    console.error(`\n✖ There is a typing mistake in ${name}${line ? `, around line ${line}` : ''}.`);
    if (line) {
      const lines = text.split('\n');
      for (let i = Math.max(0, line - 3); i < Math.min(lines.length, line + 1); i++) {
        console.error(`   ${String(i + 1).padStart(4)} | ${lines[i].replace(/\r$/, '')}`);
      }
    }
    console.error('\n  Check for: a missing or extra comma, a missing quote " or bracket } ],');
    console.error('  or a straight double quote " used inside a text (use “ ” or « » instead).\n');
    process.exit(1);
  }
}

const fmtShutter = (t) => (!t ? null : t >= 1 ? `${+t.toFixed(1)}s` : `1/${Math.round(1 / t)}s`);
const PHONES = [[/^SM-S901/, 'Samsung Galaxy S22'], [/^SM-S906/, 'Samsung Galaxy S22+'], [/^SM-S908/, 'Samsung Galaxy S22 Ultra'],
  [/^SM-G965/, 'Samsung Galaxy S9+'], [/^SM-G960/, 'Samsung Galaxy S9'], [/^OM-3$/, 'OM System OM-3'], [/^OM-1/, 'OM System OM-1']];
function cameraName(make, model) {
  if (!model) return null;
  for (const [re, name] of PHONES) if (re.test(model)) return name;
  const brand = (make || '').split(' ')[0];
  return brand && !model.toLowerCase().startsWith(brand.toLowerCase()) ? `${brand} ${model}` : model;
}

const site = readJSON(SITE_FILE, {});
const data = readJSON(PLACES_FILE, { places: [] });
let changed = false;

// ---- 1. discover folders and photos -------------------------------------
fs.mkdirSync(SRC, { recursive: true });
// "Profile" is a special folder: pictures of you for the About page, not a gallery
const PROFILE_DIR = 'Profile';
// "NOT_TO_CONSIDER" is a parking folder: photos in there never go on the site
const SKIP_DIRS = [PROFILE_DIR, 'NOT_TO_CONSIDER'].map((x) => x.toLowerCase());
const folders = fs.readdirSync(SRC, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !SKIP_DIRS.includes(d.name.toLowerCase())).map((d) => d.name);
for (const folder of folders) {
  let p = data.places.find((x) => x.folder === folder);
  if (!p) {
    p = { folder, slug: slugify(folder), title: { en: folder, it: folder }, year: '', coords: null,
      intro: { en: '', it: '' }, cover: '', photos: {} };
    data.places.push(p);
    changed = true;
    console.log(`+ new place: ${folder}`);
  }
  const files = fs.readdirSync(path.join(SRC, folder)).filter((f) => IMG_EXT.test(f)).sort();
  // photos deleted from the folder are removed from places.json too
  for (const f of Object.keys(p.photos)) {
    if (!files.includes(f)) { delete p.photos[f]; changed = true; console.log(`- removed (file no longer in folder): ${folder}/${f}`); }
  }
  if (p.cover && !files.includes(p.cover)) { p.cover = ''; changed = true; }
  for (const f of files) {
    if (!p.photos[f]) {
      p.photos[f] = { caption: { en: '', it: '' }, location: '', tags: [], coords: null, featured: false };
      changed = true;
      console.log(`+ new photo: ${folder}/${f}`);
    }
  }
  if (!p.cover && files.length) { p.cover = files[0]; changed = true; }
}

// ---- 2. process images ----------------------------------------------------
const expected = new Set();
const photos = [];
const placesOut = [];
let made = 0;
const ref = (folderAndFile) => {
  if (!folderAndFile) return null;
  const [folder, ...rest] = folderAndFile.split('/');
  const p = data.places.find((x) => x.folder === folder);
  return p ? `${p.slug}/${slugify(rest.join('/'))}` : null;
};

for (const p of data.places) {
  if (!folders.includes(p.folder)) { console.warn(`! folder not found, skipped: Photos/${p.folder}`); continue; }
  const ids = [];
  for (const [file, meta] of Object.entries(p.photos)) {
    if (meta.hidden) continue; // "hidden": true keeps a photo out of the site (e.g. a duplicate)
    const src = path.join(SRC, p.folder, file);
    if (!fs.existsSync(src)) { console.warn(`! file not found, skipped: ${p.folder}/${file}`); continue; }
    const name = slugify(file);
    const id = `${p.slug}/${name}`;
    fs.mkdirSync(path.join(OUT, 'img', p.slug), { recursive: true });
    // regenerate if the photo or its settings (e.g. "trim") changed
    const srcTime = Math.max(fs.statSync(src).mtimeMs, meta.trim ? fs.statSync(PLACES_FILE).mtimeMs : 0);
    const out = {};
    for (const [k, size] of Object.entries(SIZES)) {
      const rel = `img/${p.slug}/${name}-${size}.webp`;
      const dst = path.join(OUT, rel);
      expected.add(path.normalize(dst));
      out[k] = rel;
      if (!fs.existsSync(dst) || fs.statSync(dst).mtimeMs < srcTime) {
        // "trim": true in places.json removes a plain border (e.g. a white frame added on export)
        const input = meta.trim
          ? await sharp(src).rotate().trim({ background: '#ffffff', threshold: 40 }).toBuffer()
          : src;
        await sharp(input).rotate()
          .resize({ width: size, height: size, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: k === 'full' ? 82 : 76 })
          .toFile(dst); // sharp drops all metadata (incl. GPS) by default
        made++;
      }
    }
    const dims = await sharp(path.join(OUT, out.full)).metadata();
    const { dominant } = await sharp(path.join(OUT, out.thumb)).stats();
    const e = (await exifr.parse(src, { gps: true }).catch(() => null)) || {};
    const okGps = Number.isFinite(e.latitude) && Number.isFinite(e.longitude) && !(e.latitude === 0 && e.longitude === 0);
    const gps = okGps ? [+e.latitude.toFixed(5), +e.longitude.toFixed(5)] : null;
    // phones write their built-in camera as "lens" (e.g. "Galaxy S22 Rear Wide Camera"): not a real lens
    const lens = e.LensModel && !/rear|front|camera|samsung|iphone/i.test(e.LensModel) ? e.LensModel : null;
    photos.push({
      id, place: p.slug, src: out.full, thumb: out.thumb, w: dims.width, h: dims.height,
      color: `rgb(${dominant.r},${dominant.g},${dominant.b})`,
      caption: meta.caption || {}, location: meta.location || '', tags: meta.tags || [],
      coords: meta.coords || gps, featured: !!meta.featured,
      exif: {
        camera: cameraName(e.Make, e.Model), lens,
        focal: e.FocalLength ? `${Math.round(e.FocalLength)}mm` : null,
        aperture: e.FNumber ? `f/${+e.FNumber.toFixed(1)}` : null,
        shutter: fmtShutter(e.ExposureTime), iso: e.ISO ? `ISO ${e.ISO}` : null,
        date: e.DateTimeOriginal instanceof Date ? e.DateTimeOriginal.toISOString().slice(0, 10) : null,
      },
    });
    ids.push(id);
  }
  if (!ids.length) continue; // an empty folder does not appear on the site
  const cover = ref(`${p.folder}/${p.cover}`);
  placesOut.push({ slug: p.slug, title: p.title, year: p.year, coords: p.coords, intro: p.intro,
    cover: ids.includes(cover) ? cover : ids[0], photos: ids });
}

// ---- 3. gear summary (from EXIF) --------------------------------------------
const count = (key) => Object.entries(photos.reduce((acc, ph) => {
  const v = ph.exif[key]; if (v) acc[v] = (acc[v] || 0) + 1; return acc;
}, {})).sort((a, b) => b[1] - a[1]).map(([name]) => name);
const gear = { cameras: count('camera'), lenses: count('lens') };
for (const extra of site.extraGear || []) if (!gear.cameras.includes(extra)) gear.cameras.push(extra);
// "hideGear" in site.json: cameras / lenses not to list on the About page
const hidden = new Set((site.hideGear || []).map((x) => x.toLowerCase()));
gear.cameras = gear.cameras.filter((x) => !hidden.has(x.toLowerCase()));
gear.lenses = gear.lenses.filter((x) => !hidden.has(x.toLowerCase()));

// ---- 4. write output ----------------------------------------------------------
// Profile picture for the About page:
//   "profile.jpg"            → a file in the content/ folder (a portrait of you)
//   "Japan/IMG_0012.jpg"     → one of the portfolio photos
async function profilePhoto(value) {
  if (!value) return null;
  const inProfileDir = value.toLowerCase().startsWith(PROFILE_DIR.toLowerCase() + '/');
  if (value.includes('/') && !inProfileDir) {
    const ph = photos.find((x) => x.id === ref(value));
    return ph ? { src: ph.src, color: ph.color } : null;
  }
  // "Profile/me.jpg" → Photos/Profile/me.jpg ; "profile.jpg" → content/profile.jpg
  const src = inProfileDir ? path.join(SRC, value) : path.join(ROOT, 'content', value);
  if (!fs.existsSync(src)) { console.warn(`! profile picture not found: ${path.relative(ROOT, src)}`); return null; }
  const rel = `img/profile-${slugify(value)}.webp`;
  const dst = path.join(OUT, rel);
  expected.add(path.normalize(dst));
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  if (!fs.existsSync(dst) || fs.statSync(dst).mtimeMs < fs.statSync(src).mtimeMs) {
    await sharp(src).rotate().resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toFile(dst);
    made++;
  }
  const { dominant } = await sharp(dst).stats();
  return { src: rel, color: `rgb(${dominant.r},${dominant.g},${dominant.b})` };
}

// About text can also be written in plain text files: content/about-en.txt and content/about-it.txt
// (one paragraph per block, separated by an empty line). They win over the text in site.json.
for (const l of ['en', 'it']) {
  const tf = path.join(ROOT, 'content', `about-${l}.txt`);
  if (!fs.existsSync(tf)) continue;
  const paras = fs.readFileSync(tf, 'utf8').replace(/^\uFEFF/, '').replace(/^\s*\[[\s\S]*?\]\s*/, '').split(/\r?\n\s*\r?\n/).map((x) => x.replace(/\s*\r?\n\s*/g, ' ').trim()).filter(Boolean);
  if (paras.length) { site.about = site.about || {}; site.about.text = { ...(site.about.text || {}), [l]: paras }; }
}
const hero = ref(site.hero);
const siteOut = { ...site, hero: photos.some((x) => x.id === hero) ? hero : null,
  about: { ...site.about } };
// "image" can be one picture or a list: ["Profile/a.jpg", "Profile/b.jpg"]
{
  const list = [].concat(site.about?.image || []);
  const ph = [];
  for (const v of list) { const r = await profilePhoto(v); if (r) ph.push(r); }
  siteOut.about.photos = ph;
  siteOut.about.photo = ph[0] || null;
}
// optional banner choices: "banners": { "about": "Folder/file.jpg", ... } "homeSlides": ["Folder/file.jpg", ...]
// (the Home banner) and "homeSelection": [...] (the best photos right under it, in this order)
const known = (id) => photos.some((x) => x.id === id);
if (site.banners) {
  siteOut.banners = {};
  for (const [pg, v] of Object.entries(site.banners)) {
    const id = ref(v);
    if (known(id)) siteOut.banners[pg] = id; else console.warn(`! banners.${pg}: photo not found: ${v}`);
  }
}
for (const key of ['homeSlides', 'homeSelection']) {
  if (!Array.isArray(site[key])) continue;
  siteOut[key] = site[key].map((v) => [v, ref(v)]).filter(([v, id]) => known(id) || console.warn(`! ${key}: photo not found: ${v}`)).map(([, id]) => id);
}
// "featuredBy": who shared or published your photos. Shown on About; with "photo": "Folder/file.jpg"
// the credit also appears under that photo when it is opened
if (Array.isArray(site.featuredBy)) {
  siteOut.featuredBy = site.featuredBy.map((f) => {
    const id = f.photo ? ref(f.photo) : null;
    if (id && !known(id)) console.warn(`! featuredBy: photo not found: ${f.photo}`);
    return { ...f, photo: id && known(id) ? id : null };
  });
}
// the email is written encoded, so robots scanning the site for addresses don't find it as plain text
if (site.contact?.email) {
  siteOut.contact = { ...site.contact, emailEnc: Buffer.from(site.contact.email, 'utf8').toString('base64') };
  delete siteOut.contact.email;
}
fs.mkdirSync(path.join(OUT, 'data'), { recursive: true });

// browser-tab icon with your initials (from "name" in site.json)
{
  const initials = (site.name || '').split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '◎';
  fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'assets', 'favicon.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0f0f0e"/><text x="32" y="43" text-anchor="middle" font-family="Georgia,serif" font-size="30" fill="#ece8e1">${initials.replace(/[<&]/g, '')}</text></svg>`);
}

// image links get "?v=<fingerprint>": when you replace a photo with a new edit under the same
// file name, visitors' browsers load the new picture instead of the old saved copy
const imgVer = (rel) => `${rel}?v=${crypto.createHash('md5').update(fs.readFileSync(path.join(OUT, rel))).digest('hex').slice(0, 8)}`;
for (const ph of photos) { ph.src = imgVer(ph.src); ph.thumb = imgVer(ph.thumb); }
for (const pp of [siteOut.about?.photo, ...(siteOut.about?.photos || [])]) {
  if (pp?.src && !pp.src.includes('?v=')) pp.src = imgVer(pp.src);
}

// written here (before the pages) so the pages can point to its exact version
const contentJs = '/* generated by npm run build, do not edit */\nwindow.CONTENT = '
  + JSON.stringify({ site: siteOut, places: placesOut, photos, gear }) + ';\n';
fs.writeFileSync(path.join(OUT, 'data', 'content.js'), contentJs);
// a short fingerprint of each file: when a file changes, its link changes (?v=...),
// so visitors' browsers load the new version instead of an old saved copy
const fingerprint = (rel) => crypto.createHash('md5').update(fs.readFileSync(path.join(OUT, rel))).digest('hex').slice(0, 8);
const versions = Object.fromEntries(['data/content.js', 'assets/app.js', 'assets/style.css'].map((r) => [r, fingerprint(r)]));

const escAttr = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
// picture shown when the link is shared (WhatsApp, Instagram, ...): a 1200x630 JPEG of the hero photo.
// Apps need the full address of the picture, so "url" in site.json must be the site's address.
let shareTags = '';
if (siteOut.hero) {
  const h = photos.find((x) => x.id === siteOut.hero);
  const base = site.url ? site.url.replace(/\/*$/, '/') : '';
  const rel = 'img/share.jpg';
  const dst = path.join(OUT, rel);
  expected.add(path.normalize(dst));
  await sharp(path.join(OUT, h.src.split('?')[0])).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 84 }).toFile(dst);
  shareTags = [['property', 'og:type', 'website'], ...(base ? [['property', 'og:url', base]] : []),
    ['property', 'og:image', base + imgVer(rel)], ['property', 'og:image:width', '1200'], ['property', 'og:image:height', '630'],
    ['name', 'twitter:card', 'summary_large_image']]
    .map(([k, n, v]) => `\n  <meta ${k}="${n}" content="${escAttr(v)}">`).join('');
}

// page titles and descriptions (what Google and link previews show), from site.json
const pageTitle = `${site.name || 'Portfolio'} — Photography`;
const pageDesc = site.description || (site.statement && site.statement.en) || '';
for (const f of fs.readdirSync(OUT).filter((x) => x.endsWith('.html'))) {
  const file = path.join(OUT, f);
  let html = fs.readFileSync(file, 'utf8');
  for (const [rel, v] of Object.entries(versions)) {
    html = html.replace(new RegExp(`((?:src|href)="${rel.replace('.', '\\.')})(\\?v=[^"]*)?"`, 'g'), `$1?v=${v}"`);
  }
  html = html
    .replace(/<title>[^<]*<\/title>/, `<title>${escAttr(pageTitle)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${escAttr(pageDesc)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${escAttr(pageTitle)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${escAttr(pageDesc)}$2`)
    .replace(/\s*<meta (?:property|name)="(?:og:type|og:url|og:image[^"]*|twitter:card)"[^>]*>/g, '')
    .replace(/(<meta property="og:description"[^>]*>)/,
      (m) => m + shareTags);
  fs.writeFileSync(file, html);
}

// tab icon with the initials of the name
const initials = (site.name || '?').split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets', 'favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0f0f0e"/><text x="32" y="43" text-anchor="middle" font-family="Georgia,serif" font-size="${initials.length > 1 ? 30 : 36}" fill="#ece8e1">${initials.replace(/[<&>]/g, '')}</text></svg>\n`);
// (content.js is written above as a .js file, not .json, so the site also works when index.html is opened by double-click)
const oldJson = path.join(OUT, 'data', 'content.json');
if (fs.existsSync(oldJson)) fs.unlinkSync(oldJson);
if (changed) fs.writeFileSync(PLACES_FILE, JSON.stringify(data, null, 2) + '\n');

// remove web images whose original was deleted
let removed = 0;
const walk = (dir) => {
  if (!fs.existsSync(dir)) return;
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, d.name);
    if (d.isDirectory()) { walk(f); if (!fs.readdirSync(f).length) fs.rmdirSync(f); }
    else if (!expected.has(path.normalize(f))) { fs.unlinkSync(f); removed++; }
  }
};
walk(path.join(OUT, 'img'));

console.log(`Done: ${photos.length} photos in ${placesOut.length} places · ${made} images generated · ${removed} removed`
  + (changed ? '\nNew entries were added to content/places.json: add captions and tags there.' : ''));
