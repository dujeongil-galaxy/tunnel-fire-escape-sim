const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dir = 'D:/games/tunnel-escape/assets';
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
['i18n/zh.js','i18n/en.js','i18n/ko.js','i18n/ja.js'].forEach(f=>{
  vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8'), ctx, {filename:f});
});
const I18N = ctx.window.I18N;
const langs = Object.keys(I18N);
console.log('语言包:', langs.join(', '));

const zh = I18N.zh.nodes;
const zhKeys = Object.keys(zh).sort();
let ok = true;

langs.forEach(L=>{
  const n = I18N[L].nodes;
  const ks = Object.keys(n).sort();
  const missing = zhKeys.filter(k=>!n[k]);
  const extra = ks.filter(k=>!zh[k]);
  if(missing.length){ ok=false; console.log(`[${L}] 缺节点:`, missing.join(',')); }
  if(extra.length){ ok=false; console.log(`[${L}] 多余节点:`, extra.join(',')); }

  // 结构一致性：变体键、选项数量、length 字段
  zhKeys.forEach(k=>{
    if(!n[k]) return;
    const a = zh[k], b = n[k];
    const hasV = !!a.v, hasV2 = !!b.v;
    if(hasV !== hasV2){ ok=false; console.log(`[${L}] ${k} 变体结构不一致`); return; }
    if(hasV){
      const va = Object.keys(a.v).sort().join(','), vb = Object.keys(b.v).sort().join(',');
      if(va !== vb){ ok=false; console.log(`[${L}] ${k} 变体键不一致: ${va} vs ${vb}`); }
      Object.keys(a.v).forEach(vk=>{
        if(!b.v[vk]) return;
        const ca = (a.v[vk].c||[]).length, cb = (b.v[vk].c||[]).length;
        if(ca !== cb){ ok=false; console.log(`[${L}] ${k}.${vk} 选项数 ${ca} vs ${cb}`); }
        if(!b.v[vk].t){ ok=false; console.log(`[${L}] ${k}.${vk} 缺正文`); }
      });
    } else {
      const ca = (a.c||[]).length, cb = (b.c||[]).length;
      if(ca !== cb){ ok=false; console.log(`[${L}] ${k} 选项数 ${ca} vs ${cb}`); }
      if(typeof a.t === 'string' && typeof b.t !== 'string'){ ok=false; console.log(`[${L}] ${k} 缺正文`); }
    }
    if(a.l && (!b.l || b.l.length !== a.l.length)){ ok=false; console.log(`[${L}] ${k} 复课条数不一致`); }
    if(a.d && !b.d){ ok=false; console.log(`[${L}] ${k} 缺死亡标题`); }
  });

  if(I18N[L].ach.length !== 23){ ok=false; console.log(`[${L}] 成就数 ${I18N[L].ach.length} != 23`); }
  if(I18N[L].ev.length !== 7){ ok=false; console.log(`[${L}] 事件数 ${I18N[L].ev.length} != 7`); }
  if(I18N[L].seats.length !== 4){ ok=false; console.log(`[${L}] 座位数错误`); }
});

// 引擎图与语言包对照（用花括号深度解析，避免漏掉同一行多个节点）
const eng = fs.readFileSync(path.join(dir,'engine.js'),'utf8');
function gKeysOf(src){
  const s = src.indexOf('var G = {');
  if(s < 0) return [];
  let i = src.indexOf('{', s), depth = 0, keys = [], start = i + 1;
  for(; i < src.length; i++){
    const c = src[i];
    if(c === '{' || c === '['){ depth++; }
    else if(c === '}' || c === ']'){ depth--; if(depth === 0) break; }
    else if(depth === 1 && /[A-Za-z_]/.test(c) && /[\s,{]/.test(src[i-1])){
      const m = /^([A-Za-z_]+)\s*:/.exec(src.slice(i));
      if(m){ keys.push(m[1]); i += m[1].length - 1; }
    }
  }
  // 图字面量结束后追加的节点：G.e0 = {...} / G.resume = {...}
  const re = /^G\.([A-Za-z_][A-Za-z0-9_]*)\s*=\s*\{/gm;
  let mm;
  while((mm = re.exec(src))){
    const k = mm[1];
    if(!keys.includes(k)) keys.push(k);
  }
  return [...new Set(keys)];
}
const gKeys = gKeysOf(eng).filter(k=>zh[k]);
console.log('引擎节点:', gKeys.length, ' 语言包节点:', zhKeys.length, ' 已对齐:', gKeys.length);
const gOnly = gKeysOf(eng).filter(k=>!zh[k]);
if(gOnly.length){ ok=false; console.log('引擎有但语言包没有:', gOnly.join(',')); }
const missed = zhKeys.filter(k=>!gKeysOf(eng).includes(k));
if(missed.length){ ok=false; console.log('语言包有但引擎没有:', missed.join(',')); }

console.log(ok ? '✅ 全部一致' : '❌ 存在不一致');