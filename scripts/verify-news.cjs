/* 校验更新弹窗：四语版本号跟随 CHANGELOG 最新版本，资源版本号同步，最新变更写入公告首条。
 * 防止「代码改了、弹窗却一直挂旧版本号（如 v32）」。 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const LANGS = ['zh', 'en', 'ko', 'ja'];
// 每条公告首条必须出现的最新变更关键词（按语言）
const LATEST_KEYWORD = { zh: '手绘图', en: 'hand-drawn sketches', ko: '손그림', ja: '手描き図' };
// 资源版本号与弹窗版本号的绑定偏移（历史：v31->?v=41, v32->?v=42）
const ASSET_OFFSET = 10;

function fail(msg) { console.error('  ❌ ' + msg); process.exitCode = 1; }
function ok(msg) { console.log('  ✅ ' + msg); }
let problems = 0;
function check(cond, msg) { if (cond) ok(msg); else { fail(msg); problems++; } }

// 1) 版本真源 = CHANGELOG「## 」标题行里的最高 vNN（正文里的 ?v=43 不算）
const changelog = fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8');
const versions = changelog.split(/\r?\n/)
  .filter(l => /^##\s/.test(l))
  .flatMap(l => [...l.matchAll(/\bv(\d+)\b/g)].map(m => Number(m[1])));
const current = Math.max(...versions);
check(versions.length > 0 && Number.isFinite(current), `CHANGELOG 解析出当前版本 v${current}`);

// 2) 用 vm 真实加载四语 i18n，取 kicker 与公告首条
const news = {};
for (const lang of LANGS) {
  const src = fs.readFileSync(path.join(ROOT, 'assets', 'i18n', `${lang}.js`), 'utf8');
  const sandbox = {}; sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  const bundle = sandbox.I18N && sandbox.I18N[lang];
  const kicker = bundle && bundle.news && bundle.news.kicker || '';
  const items = bundle && bundle.news && bundle.news.items || [];
  const m = kicker.match(/v(\d+)/);
  news[lang] = { version: m ? Number(m[1]) : null, first: items[0] || '' };
  check(news[lang].version === current,
    `${lang}.js 弹窗版本 = v${current}（实际 ${news[lang].version === null ? '未解析到' : 'v' + news[lang].version}）`);
}

// 3) 四语版本完全一致
const allSame = LANGS.every(l => news[l].version === news.zh.version);
check(allSame, `四语弹窗版本一致（${LANGS.map(l => l + ':v' + news[l].version).join(' ')}）`);

// 4) 最新变更已写入各语公告【第一条】
for (const lang of LANGS) {
  check(news[lang].first.includes(LATEST_KEYWORD[lang]),
    `${lang}.js 公告首条含最新变更关键词「${LATEST_KEYWORD[lang]}」`);
}

// 5) index.html 资源版本号全部一致，且与弹窗版本绑定（版本 + 偏移）
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const assets = [...html.matchAll(/\?v=(\d+)/g)].map(m => Number(m[1]));
check(assets.length > 0 && new Set(assets).size === 1,
  `index.html 资源版本号全部一致（发现 ${assets.length} 处，取值 ${[...new Set(assets)].join(',')}）`);
const expectAsset = current + ASSET_OFFSET;
check(assets[0] === expectAsset,
  `资源版本号 = v${current} 对应 ?v=${expectAsset}（实际 ?v=${assets[0]}）`);

// 6) 四语 README 各自写有维护规则（已拆成独立文件，每个文件各写一次）
for (const lang of LANGS) {
  const file = lang === 'en' ? 'README.md' : `README.${lang}.md`;
  const readme = fs.readFileSync(path.join(ROOT, file), 'utf8');
  check(readme.includes('verify-news.cjs'),
    `${file} 写明弹窗维护规则`);
}

if (problems) { console.error(`\nverify-news: ${problems} 项失败`); process.exit(1); }
console.log(`\nverify-news: 全部通过（当前版本 v${current}）`);
