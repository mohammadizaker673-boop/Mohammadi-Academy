/**
 * Generate public/sitemap.xml from the site's real data sources, so the
 * sitemap always matches what is actually published — no manual editing.
 *
 * Sources:
 *  - Static public routes (listed below).
 *  - Articles: every `id` in pages/ArticlesPage.tsx -> /articles/<id>
 *  - Facebook videos: /videos/<post id> (each video gets its own
 *    crawlable page with the full caption + VideoObject structured data)
 *  - Knowledge store: categories and products in
 *    data/knowledgeStore.ts -> /store/category/<id>, /store/product/<id>
 *
 * Courses are DELIBERATELY excluded (ruling 2026-12-03: "no courses
 * anywhere till now" — the academy is not teaching yet). No course URL
 * (/courses, /courses/<id>, /admissions, /start, /hifz, /learn-arabic,
 * /quran-tajweed, /quran-translation, /islamic-studies) belongs in the
 * sitemap; the routes stay in code for when teaching starts, and the
 * validation below fails the build if one ever slips back in.
 *
 * Runs automatically before every build (see package.json "prebuild"), so
 * each Vercel deploy ships a fresh sitemap. That is what makes it dynamic:
 * add a course, an article, a video or a store item, push, and the next
 * deploy includes it. Run manually with: node scripts/generateSitemap.cjs
 *
 * The script VALIDATES its output and fails the build (exit 1) if the
 * sitemap is not well-formed XML or contains a known-dead URL, so a bad
 * sitemap can never deploy again.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const SITE_URL = 'https://mohammadiacademy.org';
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'public', 'sitemap.xml');

// Real lastmod dates come from git: the last commit that touched the file
// a page's content lives in. Cached per file (114 surah pages share one
// lookup). When git is unavailable — or a file has no history yet — this
// returns undefined and the URL simply omits <lastmod>: a missing date is
// honest, a made-up one misleads crawlers. On Vercel the checkout is a
// real git repo, so deploy builds get the dates.
const lastModCache = new Map();
function gitLastMod(file) {
  if (lastModCache.has(file)) return lastModCache.get(file);
  let date;
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { encoding: 'utf-8', timeout: 15000, cwd: ROOT }).trim();
    date = /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : undefined;
  } catch (e) { date = undefined; }
  lastModCache.set(file, date);
  return date;
}

// Dead Facebook post IDs that must never appear in the sitemap again.
// These posts were deleted from Facebook; their /videos/<id> pages 404.
const DEAD_FACEBOOK_IDS = [
  '1111795538300935', // Part 3 Reel 01 — "Who Was the Stranger…"
  '1112198251593997', // "Millions Have Eyes and Cannot See"
  '1112710914876064', // MBS Reel 01 — "The Leader of Makkah and Madinah…"
  '1111123108368178', // "Every Click, Every Like Is Being Watched"
  '1110142435132912', // Debate video — "If You Can Prove It…"
];

// Course ids that have a dedicated canonical page plus a JS redirect from
// /courses/<id> (see App.tsx) — kept only so the validation below can
// prove none of them is in the sitemap. Courses are excluded from the
// sitemap by ruling (see header); this set is the tripwire, not a source.
const REDIRECTED_COURSE_IDS = new Set(['quran-translation', 'islamic-studies']);

// path, changefreq, priority, source file — lastmod is that file's last
// commit date (see gitLastMod above). Fallback is App.tsx (routes change
// there), and a URL with no known date omits <lastmod> entirely.
const STATIC_ROUTES = [
  ['/', 'weekly', '1.0', 'pages/HomePage.tsx'],
  ['/articles', 'weekly', '0.7', 'pages/ArticlesPage.tsx'],
  ['/links', 'weekly', '0.7', 'pages/LinksPage.tsx'],
  ['/videos', 'daily', '0.8', 'pages/VideosPage.tsx'],
  ['/quran', 'weekly', '0.9', 'pages/QuranPage.tsx'],
  ['/tools', 'weekly', '0.9', 'pages/tools/ToolsIndexPage.tsx'],
  ['/tools/prayer-times', 'weekly', '0.8', 'pages/tools/PrayerTimesPage.tsx'],
  ['/tools/qibla', 'monthly', '0.8', 'pages/tools/QiblaPage.tsx'],
  ['/tools/hijri-converter', 'monthly', '0.8', 'pages/tools/HijriConverterPage.tsx'],
  ['/tools/zakat-calculator', 'monthly', '0.8', 'pages/tools/ZakatCalculatorPage.tsx'],
  ['/tools/duas', 'weekly', '0.8', 'pages/tools/DuaLibraryPage.tsx'],
  ['/tools/tasbih-counter', 'weekly', '0.8', 'pages/tools/TasbihPage.tsx'],
  ['/tools/99-names-of-allah', 'monthly', '0.8', 'pages/tools/NamesOfAllahPage.tsx'],
  ['/tools/quran-verse-search', 'weekly', '0.8', 'pages/tools/VerseSearchPage.tsx'],
  ['/tools/ramadan-countdown', 'weekly', '0.8', 'pages/tools/RamadanCountdownPage.tsx'],
  ['/tools/daily-hadith', 'daily', '0.8', 'pages/tools/DailyHadithPage.tsx'],
  ['/tools/arabic-learning', 'weekly', '0.8', 'pages/tools/ArabicLearningPage.tsx'],
  ['/tools/tajweed', 'weekly', '0.8', 'pages/tools/TajweedLabPage.tsx'],
  ['/tools/islamic-quiz', 'weekly', '0.8', 'pages/tools/QuizPage.tsx'],
  ['/tools/hifz-tracker', 'weekly', '0.8', 'pages/tools/HifzTrackerPage.tsx'],
  ['/tools/hifz-planner', 'weekly', '0.8', 'pages/tools/HifzPlannerPage.tsx'],
  ['/tools/worksheets', 'weekly', '0.8', 'pages/tools/WorksheetGeneratorPage.tsx'],
  ['/resources', 'weekly', '0.7', 'pages/StudyLibraryPage.tsx'],
  ['/store', 'monthly', '0.6', 'pages/store/KnowledgeStoreHome.tsx'],
  ['/about', 'monthly', '0.7', 'pages/AboutUs.tsx'],
  ['/faq', 'monthly', '0.7', 'pages/FAQPage.tsx'],
  ['/contact', 'monthly', '0.7', 'pages/ContactUs.tsx'],
  ['/privacy', 'yearly', '0.5', 'pages/PrivacyPolicy.tsx'],
  ['/terms', 'yearly', '0.5', 'pages/TermsPage.tsx'],
];

function extractIds(file, regex) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf-8');
  const ids = [];
  let m;
  const re = new RegExp(regex.source, 'gm');
  while ((m = re.exec(src)) !== null) {
    if (!ids.includes(m[1])) ids.push(m[1]);
  }
  return ids;
}

/** Extract `id:` values from one exported array section of a file only. */
function extractSectionIds(file, sectionStart, regex) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf-8');
  const start = src.indexOf(sectionStart);
  if (start === -1) return [];
  const end = src.indexOf('\n];', start);
  const section = end === -1 ? src.slice(start) : src.slice(start, end);
  const ids = [];
  let m;
  const re = new RegExp(regex.source, 'gm');
  while ((m = re.exec(section)) !== null) {
    if (!ids.includes(m[1])) ids.push(m[1]);
  }
  return ids;
}

/** XML-escape text for sitemap values (captions contain & and quotes). */
function escapeXml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function main() {
  const urls = STATIC_ROUTES.map(([p, f, pr, src]) => [p, f, pr, gitLastMod(src) || gitLastMod('App.tsx')]);
  const staticPaths = new Set(STATIC_ROUTES.map(r => r[0]));
  // Quran reader — every surah gets its own crawlable page.
  const quranLastMod = gitLastMod('pages/QuranSurahPage.tsx') || gitLastMod('App.tsx');
  for (let n = 1; n <= 114; n += 1) {
    const p = `/quran/${n}`;
    if (!staticPaths.has(p)) urls.push([p, 'monthly', '0.7', quranLastMod]);
  }
  // Video sitemap data keyed by page path, for <video:video> blocks.
  // Google discovers videos (and their thumbnails) from these entries,
  // which the plain <url> list alone does not give it.
  const videoMeta = {};

  // Facebook videos -> /videos/<post id>, with the post's real publish
  // date as lastmod. Dead posts are skipped (the sync script already
  // drops them, but never trust a single layer).
  try {
    const fb = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'academyPosts.json'), 'utf-8'));
    for (const p of fb.posts || []) {
      if (DEAD_FACEBOOK_IDS.includes(p.id)) continue;
      const lastmod = p.created_at ? String(p.created_at).slice(0, 10) : undefined;
      const loc = `/videos/${p.id}`;
      urls.push([loc, 'weekly', '0.7', lastmod]);
      // thumbnail_loc: the permanent Drive URL (see the sync script —
      // Facebook CDN links expire within days, which is what made most
      // videos ineligible). Only include it when it is a Drive link.
      videoMeta[loc] = {
        title: (p.title || '').slice(0, 100),
        description: (p.caption || '').replace(/\s+/g, ' ').trim().slice(0, 200),
        thumbnail_loc: (p.thumbnail_url || '').startsWith('https://drive.google.com/thumbnail?id=')
          ? p.thumbnail_url : '',
        content_loc: p.url || '',
        publication_date: lastmod || '',
      };
    }
  } catch (e) { /* no synced posts yet */ }

  // Articles -> /articles/<id>. lastmod falls back to App.tsx so every
  // article always carries a date (data/articles.ts has no usable git
  // history in some checkouts, which used to leave all 8 without one).
  const articleIds = extractIds('data/articles.ts', /^\s*id: '([^']+)'/);
  const articlesLastMod = gitLastMod('data/articles.ts') || gitLastMod('App.tsx');
  for (const id of articleIds) {
    urls.push([`/articles/${id}`, 'monthly', '0.6', articlesLastMod]);
  }

  // Knowledge store -> /store/category/<id> and /store/product/<id>.
  // Scoped to the STORE_CATEGORIES / STORE_PRODUCTS arrays so the
  // testimonial, purchase and download ids in the same file are not picked up.
  const categoryIds = extractSectionIds(
    'data/knowledgeStore.ts',
    'export const STORE_CATEGORIES',
    /^\s*id: '([^']+)'/
  );
  const storeLastMod = gitLastMod('data/knowledgeStore.ts') || gitLastMod('App.tsx');
  for (const id of categoryIds) {
    urls.push([`/store/category/${id}`, 'monthly', '0.6', storeLastMod]);
  }
  const productIds = extractSectionIds(
    'data/knowledgeStore.ts',
    'export const STORE_PRODUCTS',
    /^\s*id: '([^']+)'/
  );
  for (const id of productIds) {
    urls.push([`/store/product/${id}`, 'monthly', '0.6', storeLastMod]);
  }

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
  ];
  for (const [loc, freq, pri, lastmod] of urls) {
    const lastmodTag = lastmod ? `<lastmod>${lastmod}</lastmod>` : '';
    const v = videoMeta[loc];
    const videoTag = v
      ? `<video:video>`
        + (v.thumbnail_loc ? `<video:thumbnail_loc>${escapeXml(v.thumbnail_loc)}</video:thumbnail_loc>` : '')
        + `<video:title>${escapeXml(v.title)}</video:title>`
        + (v.description ? `<video:description>${escapeXml(v.description)}</video:description>` : '')
        + (v.content_loc ? `<video:content_loc>${escapeXml(v.content_loc)}</video:content_loc>` : '')
        + (v.publication_date ? `<video:publication_date>${v.publication_date}</video:publication_date>` : '')
        + `</video:video>`
      : '';
    lines.push(
      `  <url><loc>${SITE_URL}${loc}</loc>${lastmodTag}<changefreq>${freq}</changefreq><priority>${pri}</priority>${videoTag}</url>`
    );
  }
  lines.push('</urlset>');
  const xml = lines.join('\n') + '\n';

  // ─── Build-time validation: fail loudly rather than deploy a bad sitemap ───
  const fail = (msg) => {
    console.error(`SITEMAP ERROR: ${msg}`);
    process.exit(1);
  };
  const urlOpen = (xml.match(/<url>/g) || []).length;
  const urlClose = (xml.match(/<\/url>/g) || []).length;
  if (
    !xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>') ||
    !xml.trimEnd().endsWith('</urlset>') ||
    urlOpen === 0 ||
    urlOpen !== urlClose
  ) {
    fail('generated sitemap is not well-formed XML.');
  }
  for (const dead of DEAD_FACEBOOK_IDS) {
    if (xml.includes(dead)) {
      fail(`sitemap contains dead Facebook post ${dead} — refusing to write.`);
    }
  }
  if (/\/courses\/level-/.test(xml)) {
    fail('sitemap contains bogus /courses/level-* URLs.');
  }
  // No course URLs anywhere — ruling 2026-12-03 ("no courses anywhere
  // till now"). The routes stay in code for when teaching starts, but
  // they must never be discoverable through the sitemap.
  const COURSE_URL_PATTERNS = [
    '/courses', '/admissions', '/start', '/start-learning', '/hifz',
    '/learn-arabic', '/quran-tajweed', '/quran-translation', '/islamic-studies',
  ];
  for (const p of COURSE_URL_PATTERNS) {
    if (xml.includes(`<loc>${SITE_URL}${p}`) || xml.includes(`<loc>${SITE_URL}${p}/`)) {
      fail(`sitemap contains course URL ${p} — courses are excluded by ruling.`);
    }
  }
  for (const id of REDIRECTED_COURSE_IDS) {
    if (xml.includes(`/courses/${id}`)) {
      fail(`sitemap contains redirected /courses/${id} (canonical is /${id}).`);
    }
  }

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, xml, 'utf-8');
  const videoCount = urls.filter(u => u[0].startsWith('/videos/')).length;
  const storeCount = urls.filter(u => u[0].startsWith('/store/')).length;
  console.log(
    `Sitemap: ${urls.length} URLs (${STATIC_ROUTES.length} static, ${articleIds.length} articles, ${videoCount} videos, ${storeCount} store) -> ${OUT}`
  );
}

main();
