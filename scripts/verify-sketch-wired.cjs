/* 校验手绘图真正接进游戏：映射表完整、文件存在、引擎/页面/样式接线齐全。
   防的是"图只躺在画廊页、游戏里一张不显示"这种只做资源不接线的回归。 */
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
let fail = 0;
function check(ok, label) {
  console.log((ok ? '  ✅ ' : '  ❌ ') + label);
  if (!ok) fail++;
}

// 1) 映射表 68 条，与文案段数一一对应
const sandbox = {}; sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/i18n/zh.js'), 'utf8'), sandbox);
const N = sandbox.I18N.zh.nodes;
const slots = [];
for (const id of Object.keys(N)) {
  const v = N[id];
  if (v.v) for (const vk of Object.keys(v.v)) slots.push(id + ':' + vk);
  else slots.push(id);
}
const mapSandbox = {}; mapSandbox.window = mapSandbox;
vm.createContext(mapSandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/sketches.js'), 'utf8'), mapSandbox);
const map = mapSandbox.SKETCHES || {};
const keys = Object.keys(map);
check(keys.length === 68, `映射表 68 条（实际 ${keys.length}）`);
check(slots.length === 68, `文案段数 68（实际 ${slots.length}）`);
let missing = [];
for (const k of slots) if (!map[k]) missing.push(k);
check(missing.length === 0, `每段文案都有图（缺 ${missing.length}${missing.length ? ': ' + missing.slice(0, 4).join(',') : ''}）`);

// 2) 每条映射指向的文件真实存在
let badFile = [];
for (const k of keys) {
  const rel = String(map[k]).split('?')[0];
  if (!fs.existsSync(path.join(ROOT, rel))) badFile.push(rel);
}
check(badFile.length === 0, `全部映射文件存在（缺 ${badFile.length}${badFile.length ? ': ' + badFile[0] : ''}）`);
check(keys.every(k => /^sketches\/\d{2}-.*\.svg\?v=\d+$/.test(map[k])), '映射路径带版本号且指向 sketches/*.svg');

// 3) 接线：页面容器 + 脚本引入 + 引擎调用 + 样式
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
check(/id="sketch"/.test(html), 'index.html 有 #sketch 容器');
check(/assets\/sketches\.js\?v=\d+/.test(html), 'index.html 引入 sketches.js');
const engine = fs.readFileSync(path.join(ROOT, 'assets/engine.js'), 'utf8');
const engineCode = engine.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''); // 去掉注释，防止"注释掉调用"蒙混过关
check(/function showSketch\s*\(/.test(engineCode), 'engine.js 定义 showSketch()');
// 去掉函数定义行本身，再找调用（否则把定义误当成调用，注释掉真调用也能蒙混过关）
const engineNoDef = engineCode.replace(/function\s+showSketch\s*\([^)]*\)\s*\{/, '');
check(/showSketch\s*\(\s*id\s*,\s*vk\s*\)/.test(engineNoDef), 'render() 真实调用 showSketch(id, vk)（非注释、非定义）');
check(/window\.SKETCHES/.test(engine), '引擎读取映射表');
const css = fs.readFileSync(path.join(ROOT, 'assets/style.css'), 'utf8');
check(/#sketch\s+img/.test(css), 'style.css 有 #sketch img 样式');

// 4) 弹窗版本与资源版本绑定（沿用 verify-news 口径）
const changelog = fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8');
const versions = [...changelog.matchAll(/^## .*?\bv(\d+)\b/gm)].map(m => Number(m[1]));
const current = Math.max(...versions);
const kickerMatch = fs.readFileSync(path.join(ROOT, 'assets/i18n/zh.js'), 'utf8').match(/kicker:"v(\d+)/);
check(kickerMatch && Number(kickerMatch[1]) === current, `弹窗版本 = CHANGELOG 最高版本 v${current}`);
check(html.includes('sketches.js?v=' + (current + 10)), `index.html 的 sketches.js 版本 = v${current}+10`);
check(keys.every(k => String(map[k]).endsWith('?v=' + (current + 10))), `映射表内每张图版本 = v${current}+10`);

console.log('\nverify-sketch-wired: ' + (fail ? `失败 ${fail} 项` : '全部通过'));
process.exit(fail ? 1 : 0);
