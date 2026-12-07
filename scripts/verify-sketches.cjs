/* 校验游戏场景手绘示意图：68 张 SVG + 画廊页引用一致 + 每图有阶段标签。 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(ROOT, 'sketches');
const GALLERY = path.join(DIR, 'game-index.html');
const EXPECTED = 68;
const STAGES = ['逃生', '车门', '工具', '破窗', '隧道', '死亡', '突发', '接回'];
const STAGE_COLORS = ['#2e7d5b', '#3a6ea5', '#8a5a2b', '#a85520', '#2f6f78', '#b3272d', '#d1495b', '#6b5ca5'];

function fail(msg) { console.error('  ❌ ' + msg); process.exitCode = 1; }
function ok(msg) { console.log('  ✅ ' + msg); }

let problems = 0;
function check(cond, msg) { if (cond) ok(msg); else { fail(msg); problems++; } }

if (!fs.existsSync(DIR)) { fail('缺少 sketches/ 目录'); process.exit(1); }

const files = fs.readdirSync(DIR).filter(f => f.endsWith('.svg')).sort();
check(files.length === EXPECTED, `SVG 数量 = ${EXPECTED}（实际 ${files.length}）`);

let tagged = 0, numbered = 0;
const seq = new Set();
for (const f of files) {
  const src = fs.readFileSync(path.join(DIR, f), 'utf8');
  const pill = STAGE_COLORS.some(c => src.includes(`rx="12" fill="${c}"`));
  const text = /<text[^>]*font-size="13" fill="#fff">[^<]+<\/text>/.test(src);
  if (pill && text) tagged++;
  const m = f.match(/^(\d{2})-/);
  if (m) { numbered++; seq.add(Number(m[1])); }
}
check(tagged === EXPECTED, `每张图含彩色阶段标签（${tagged}/${EXPECTED}）`);
check(numbered === EXPECTED, `每张图带两位序号前缀（${numbered}/${EXPECTED}）`);
check(seq.size === EXPECTED && Math.min(...seq) === 1 && Math.max(...seq) === EXPECTED,
  `序号 1..${EXPECTED} 完整无缺`);

const gallery = fs.readFileSync(GALLERY, 'utf8');
let refs = 0, missing = [];
for (const f of files) {
  if (gallery.includes(f)) refs++; else missing.push(f);
}
check(refs === EXPECTED, `画廊页引用全部 ${EXPECTED} 张图（实际 ${refs}）`);
if (missing.length) fail('画廊页漏引用: ' + missing.join(', '));

check(STAGES.every(s => gallery.includes(s)), '画廊页含全部 8 个阶段图例');
check(gallery.includes('class="tag"'), '画廊卡片含剧情标签');

if (problems === 0) console.log('VERIFY-SKETCHES OK');
else { console.error(`VERIFY-SKETCHES FAILED (${problems})`); process.exit(1); }
