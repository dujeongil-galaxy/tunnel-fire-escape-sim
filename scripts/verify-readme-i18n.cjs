/* 校验四语 README 已拆成独立文件：超链接互相切换、单页单语、无 #languages 死锚点。 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const FILES = {
  en: 'README.md',
  zh: 'README.zh.md',
  ko: 'README.ko.md',
  ja: 'README.ja.md',
};
// 每语的分隔二级标题（用来确认「单页单语」——其它语言的标题不应混入）
const H2 = {
  en: ['What this is', 'Why it plays like this', 'Run locally', 'Global stats', 'Disclaimer'],
  zh: ['这是什么', '为什么这样设计', '本地运行', '全球统计', '免责'],
  ko: ['무엇인가', '왜 이렇게 설계했나', '로컬 실행', '글로벌 통계', '면책'],
  ja: ['これは何か', '設計意図', 'ローカルで動かす', '世界統計', '免責'],
};

function fail(msg) { console.error('  ❌ ' + msg); process.exitCode = 1; }
function ok(msg) { console.log('  ✅ ' + msg); }
let problems = 0;
function check(cond, msg) { if (cond) ok(msg); else { fail(msg); problems++; } }

const texts = {};
for (const lang of Object.keys(FILES)) {
  const p = path.join(ROOT, FILES[lang]);
  check(fs.existsSync(p), `${FILES[lang]} 存在`);
  if (!fs.existsSync(p)) continue;
  texts[lang] = fs.readFileSync(p, 'utf8');
}

if (Object.keys(texts).length === Object.keys(FILES).length) {
  // 1) 首行必须是语言切换行，且用 Markdown 超链接指向其余三个文件
  for (const lang of Object.keys(FILES)) {
    const first = texts[lang].split(/\r?\n/)[0];
    check(first.startsWith('> '), `${FILES[lang]} 首行是语言切换引用行`);
    for (const other of Object.keys(FILES)) {
      if (other === lang) continue;
      const target = FILES[other];
      check(new RegExp(`\\[[^\\]]+\\]\\(${target.replace('.', '\\.')}\\)`).test(first),
        `${FILES[lang]} 顶部有指向 ${target} 的超链接`);
    }
    // 当前语言应加粗而非链接
    check(/\*\*[^*]+\*\*/.test(first), `${FILES[lang]} 当前语言加粗显示`);
  }

  // 2) 单页单语：本语 H2 齐全，且不混入其它语言的 H2
  for (const lang of Object.keys(FILES)) {
    for (const h of H2[lang]) {
      check(texts[lang].includes('## ' + h), `${FILES[lang]} 含本语章节「${h}」`);
    }
    for (const other of Object.keys(FILES)) {
      if (other === lang) continue;
      const mixed = H2[other].filter(h => texts[lang].includes('## ' + h));
      check(mixed.length === 0, `${FILES[lang]} 未混入 ${other} 章节（${mixed.join(',') || '无'}）`);
    }
  }

  // 3) 无 #languages 死锚点、无整页多语 badge
  for (const lang of Object.keys(FILES)) {
    check(!texts[lang].includes('#languages'), `${FILES[lang]} 无 #languages 死锚点`);
    check(!/img\.shields\.io\/badge\/i18n-/.test(texts[lang]), `${FILES[lang]} 无整页多语徽章`);
  }

  // 4) 友链数量一致（每语 10 条），URL 集合一致
  const urlsByLang = {};
  for (const lang of Object.keys(FILES)) {
    // 只取 ## Friends 段之后的链接，避开顶部 Play 徽章的官网链接
    const friendsPart = texts[lang].split(/^## (?:Friends|友链|친구 사이트|リンク)\s*$/m)[1] || '';
    const urls = [...friendsPart.matchAll(/\]\((https:\/\/dujeongil-galaxy\.github\.io\/[^)]+)\)/g)].map(m => m[1]);
    urlsByLang[lang] = [...new Set(urls)].sort();
    check(urlsByLang[lang].length === 10, `${FILES[lang]} 友链 10 条（实际 ${urlsByLang[lang].length}）`);
  }
  const base = urlsByLang.en.join('|');
  for (const lang of Object.keys(FILES)) {
    check(urlsByLang[lang].join('|') === base, `${FILES[lang]} 友链 URL 集合与英文一致`);
  }

  // 5) 画廊链接每语都有（新拆分不能丢资源入口）
  for (const lang of Object.keys(FILES)) {
    check(texts[lang].includes('sketches/game-index.html'), `${FILES[lang]} 保留画廊页链接`);
  }
}

if (problems) { console.error(`\nverify-readme-i18n: ${problems} 项失败`); process.exit(1); }
console.log('verify-readme-i18n: 全部通过（四语独立 README + 超链接切换）');
