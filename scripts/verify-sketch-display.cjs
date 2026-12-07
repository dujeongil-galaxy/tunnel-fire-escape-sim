// 校验游戏内手绘图的显示尺寸与字号放大，防止回退成小字。
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'sketches');
let failed = 0;
function check(ok, msg) {
  console.log((ok ? '  OK  ' : '  FAIL') + ' ' + msg);
  if (!ok) failed++;
}

// 1) 容器宽度：应为 680px（= #app 内容区 720 - 2*20），1:1 显示 SVG
const css = fs.readFileSync(path.join(ROOT, 'assets/style.css'), 'utf8');
const m = css.match(/#sketch\s+img\s*\{[^}]*max-width:\s*(\d+)px/);
check(!!m && Number(m[1]) >= 680, `#sketch img max-width >= 680px（实际 ${m ? m[1] : '未找到'}）`);

// 2) 资源版本与弹窗版本绑定（v36 -> 46）
const changelog = fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8');
const heads = [...changelog.matchAll(/^##\s+.*?v(\d+)\b/gm)].map(x => Number(x[1]));
const current = Math.max(...heads);
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
check(html.includes('sketches.js?v=' + (current + 10)), `sketches.js 资源版本 = v${current + 10}`);

// 3) 68 张 SVG 全部放大：标题 26、最小字号 >= 14
const files = fs.readdirSync(DIR).filter(f => /^\d{2}-.*\.svg$/.test(f));
check(files.length === 68, `SVG 张数 = 68（实际 ${files.length}）`);
let bigTitle = 0, noSmall = 0;
for (const f of files) {
  const s = fs.readFileSync(path.join(DIR, f), 'utf8');
  if (/font-size="26"/.test(s)) bigTitle++;
  const sizes = [...s.matchAll(/font-size="(\d+)"/g)].map(x => Number(x[1]));
  if (sizes.length && Math.min(...sizes) >= 14) noSmall++;
}
check(bigTitle === 68, `每张图标题字号放大到 26（${bigTitle}/68）`);
check(noSmall === 68, `每张图无小于 14px 的字（${noSmall}/68）`);

console.log(failed ? `\n失败 ${failed} 项` : '\n手绘图显示校验全部通过');
process.exit(failed ? 1 : 0);
