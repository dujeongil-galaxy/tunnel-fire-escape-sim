const fs = require('fs');
const src = fs.readFileSync('assets/engine.js', 'utf8');
const start = src.indexOf('var KW = {');
const end = src.indexOf('/* ---------------- 打字机');
const code = 'var LANG="zh";' + src.slice(start, end) + ';globalThis.__hl = hl;';
eval(code);
const r = globalThis.__hl("你拍门、喊、踹。\n\n门还是关着。唯一能做的两件事——拉应急阀、拿安全锤——一件都没做。");
console.log(r);
console.log('has kw:', /class="kw"/.test(r));