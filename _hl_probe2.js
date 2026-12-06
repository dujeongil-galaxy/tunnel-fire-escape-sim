const fs = require('fs');
const src = fs.readFileSync('assets/engine.js', 'utf8');
const start = src.indexOf('var KW = {');
const end = src.indexOf('/* ---------------- 打字机');
const code = 'var LANG="zh";' + src.slice(start, end) + ';globalThis.__hl = hl;';
eval(code);
const t = "你站在车右侧。\n\n在你右侧，隧道壁上有一扇绿色的门，门帽上的灯还亮着。它离你大约15米。\n\n隧道里已经没有空气了。前面是那辆正在烧的货车。";
console.log(globalThis.__hl(t));
console.log('kw:', /class="kw"/.test(globalThis.__hl(t)), 'kw2:', /class="kw2"/.test(globalThis.__hl(t)));