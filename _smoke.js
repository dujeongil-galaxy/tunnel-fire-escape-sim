/* 无头冒烟测试：最小 DOM 替身 + 两条剧本 */
const fs = require('fs');
const vm = require('vm');

function el(id){
  const e = {
    id: id || "", children: [], style: {}, _text: "", _html: "", href: "", className: "",
    classList: {
      _s: new Set(),
      add(){ [].forEach.call(arguments, x => this._s.add(x)); },
      remove(){ [].forEach.call(arguments, x => this._s.delete(x)); },
      contains(x){ return this._s.has(x); }
    },
    appendChild(c){ this.children.push(c); return c; },
    remove(){},
    addEventListener(t, f){ (this._h = this._h || {})[t] = f; },
    setAttribute(){}, getAttribute(){ return null; },
    scrollIntoView(){}, querySelectorAll(){ return []; },
    get firstChild(){ if(!this.children.length) this.children.push(el("_i")); return this.children[0]; },
    set textContent(v){ this._text = String(v); },
    get textContent(){ return this._text; },
    set innerHTML(v){ this._html = String(v); this.children = []; },
    get innerHTML(){ return this._html; }
  };
  return e;
}

const IDS = ["smokeVal","smokeBar","mindVal","mindBar","clock","step","timerWrap","scene","cards",
  "choices","intro","hud","foot","difTag","begin","achBtn","starBtn","starNote","achModal",
  "achClose","achTitle","achCount","achBar","achTip","achList","langs","diffs","title",
  "subtitle","intro1","introRule","collect","links"];

function makeGame(langPrefix, opts){
  opts = opts || {};
  const registry = {};
  const opened = [];
  IDS.forEach(i => registry[i] = el(i));
  const listeners = {}, store = {};
  const document = {
    documentElement: { lang: "" },
    body: el("body"),
    getElementById: id => registry[id] || null,
    createElement: () => el(""),
    createTextNode: t => ({ nodeValue: String(t), textContent: String(t) }),
    querySelectorAll: () => [],
    addEventListener: (t, f) => { (listeners[t] = listeners[t] || []).push(f); }
  };
  const sandbox = {
    console, setTimeout, clearTimeout, setInterval, clearInterval, URLSearchParams, document,
    navigator: { language: langPrefix || "zh-CN" },
    location: { search: "", pathname: "/index.html", replace(){} },
    localStorage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); }
    },
    open: u => { opened.push(u); },
    fetch: u => {
      if(opts.stats && String(u).indexOf("stats.json") >= 0){
        return Promise.resolve({ json: () => Promise.resolve(opts.stats) });
      }
      return Promise.reject(new Error("offline"));
    }
  };
  sandbox.window = sandbox;
  sandbox.window.scrollTo = () => {};
  if(opts.star){ store["tfe_star_v1"] = String(Date.now()); }
  vm.createContext(sandbox);
  ["assets/i18n/zh.js","assets/i18n/en.js","assets/i18n/ko.js","assets/i18n/ja.js",
   "assets/config.js","assets/engine.js"].forEach(f => {
    vm.runInContext(fs.readFileSync(f, "utf8"), sandbox, { filename: f });
  });
  (listeners["DOMContentLoaded"] || []).forEach(f => f());
  return { registry, store, opened };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

function clickIndex(host, i){
  const btns = host.children.filter(c => typeof c.onclick === "function");
  if(!btns[i]) return false;
  btns[i].onclick();
  return true;
}

async function run(lang, script, opts){
  const { registry, store, opened } = makeGame(lang, opts);
  registry["diffs"].children[2].onclick();   // 硬核：无打字机、无缓冲
  registry["begin"].onclick();
  const trail = [];
  let i = 0;
  for(let guard = 0; guard < 40; guard++){
    await sleep(4);
    const scene = registry["scene"]._text.replace(/\s+/g, " ").slice(0, 16);
    trail.push(scene);
    const btns = registry["choices"].children.filter(c => typeof c.onclick === "function");
    if(!btns.length) break;
    // 结算页只有一个「换一局」按钮
    if(btns.length === 1 && registry["choices"]._text.indexOf("undefined") === -1){
      const verdict = registry["choices"].children[0];
      if(verdict && verdict._html && /verdict/.test(verdict.className)) break;
    }
    const pickIdx = (i < script.length) ? script[i] : 0;
    i++;
    if(!clickIndex(registry["choices"], pickIdx)) break;
    await sleep(4);
  }
  if(registry["starBtn"] && registry["starBtn"].onclick){ registry["starBtn"].onclick(); }
  if(registry["starBtn"] && registry["starBtn"]._h && registry["starBtn"]._h.click){ registry["starBtn"]._h.click(); }
  await sleep(30);
  const box = registry["choices"].children[0];
  const steamEl = registry["choices"].children.find(c => c.className === "steam");
  const findById = (node, id) => {
    if(!node || !node.children) return null;
    for(const c of node.children){ if(c.id === id) return c; const r = findById(c, id); if(r) return r; }
    return null;
  };
  const sbtn = findById(registry["choices"], "scoreBtn");
  if(sbtn) sbtn.onclick();
  const listHtml = registry["achList"]._html || "";
  const pcts = [...listHtml.matchAll(/>([\d.]+)%</g)].map(m => m[1] + "%");
  return {
    trail,
    scoreBtn: sbtn ? "有" : "无",
    scoreUrl: opened.length ? opened[opened.length - 1].slice(0, 88) : "（未触发）",
    pctCount: pcts.length,
    pctSample: pcts.slice(0, 4).join(" "),
    tip: (registry["achTip"]._text || "").replace(/\s+/g, " ").slice(-42),
    steam: steamEl ? steamEl._html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "（无新解锁面板）",
    star: registry["starNote"]._text.replace(/\s+/g, " ").slice(0, 40),
    verdict: box ? (box.className || "") + " | " + (box._html || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").slice(0, 70) : "无",
    ach: registry["achCount"]._text,
    links: registry["links"]._html || "",
    keys: Object.keys(store)
  };
}

(async () => {
  // 正确路径：look → alarm → valve → door_open → tunnel → cross → safe
  const a = await run("zh-CN", [1, 0, 1, 0, 0, 0, 0]);
  console.log("【剧本·正确路径】");
  console.log("  轨迹:", a.trail.slice(0, 8).join(" → "));
  console.log("  结算:", a.verdict);
  console.log("  成就:", a.ach);
  console.log("  蒸汽面板:", a.steam || "（空）");
  console.log("  星标提示:", a.star || "（空）");

  // 错误路径：start → sleep → 等别人先动
  const b = await run("zh-CN", [0, 2]);
  console.log("【剧本·错误路径】");
  console.log("  轨迹:", b.trail.slice(0, 5).join(" → "));
  console.log("  结算:", b.verdict);

  // 英文环境
  const c = await run("en-US", [1, 0, 1, 0, 0, 0, 0]);
  console.log("【英文环境】");
  console.log("  轨迹:", c.trail.slice(0, 4).join(" → "));
  console.log("  结算:", c.verdict);

  // 韩语环境
  const d = await run("ko-KR", [0, 0]);
  console.log("【韩语环境】");
  console.log("  结算:", d.verdict.slice(0, 60));

  // 日语环境
  const e = await run("ja-JP", [0, 0]);
  console.log("【日语环境】");
  console.log("  结算:", e.verdict.slice(0, 60));

  // 全球统计：有数据（新手打一局就应看到别人的百分比）
  const fakeStats = { players: 40, ach: { survive: 12, first_step: 40, die_smoke: 26, fast60: 3 } };
  const g = await run("zh-CN", [1, 0, 1, 0, 0, 0, 0], { stats: fakeStats });
  console.log("【全球统计】");
  console.log("  提交按钮:", g.scoreBtn);
  console.log("  提交链接:", g.scoreUrl);
  console.log("  百分比条数:", g.pctCount, "样例:", g.pctSample);
  console.log("  面板脚注:", g.tip);
  console.log("  Star 提示:", g.star);
  console.log("  本地是否被写入伪造星标:", g.keys.indexOf("tfe_star_v1") >= 0 ? "是 ❌" : "否 ✅");
  console.log("  友链卡片数:", (g.links.match(/class="lcard"/g) || []).length);
  console.log("  友链首条:", (g.links.match(/<b>(.*?)<\/b>/) || [,""])[1]);

  // 90 秒死线：sleep(70) → at_door(20) = 90，再走一步就超
  const t = await run("zh-CN", [0, 0, 0]);
  console.log("【90 秒死线】");
  console.log("  轨迹:", t.trail.slice(0, 5).join(" → "));
  console.log("  结算:", t.verdict.slice(0, 70));
  const timeoutOk = /N/.test(t.verdict) && /(90 秒到了|90 секунд|90秒が来た|90 秒|still inside|아직 안에)/.test(t.verdict);
  console.log("  判定:", timeoutOk ? "超时判死 ✅" : "❌ 未按 90 秒判死");
})().catch(err => { console.error("RUNTIME ERROR:", err); process.exit(1); });