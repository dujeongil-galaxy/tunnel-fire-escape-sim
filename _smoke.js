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
    set innerHTML(v){ this._html = String(v); this._text = String(v).replace(/<[^>]+>/g, ""); this.children = []; },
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
    location: { search: opts.lang ? "?lang=" + opts.lang : "", pathname: "/index.html", replace(){} },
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
  if(opts.noShuffle) sandbox.__TFE_NO_SHUFFLE__ = true;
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
  opts = Object.assign({}, opts, { lang: String(lang || "zh").slice(0, 2) });
  const { registry, store, opened } = makeGame(lang, opts);
  registry["diffs"].children[2].onclick();   // 硬核：无打字机、无缓冲
  registry["begin"].onclick();
  const trail = [];
  let i = 0;
  for(let guard = 0; guard < 40; guard++){
    await sleep(4);
    const sceneFull = registry["scene"]._text.replace(/\s+/g, " ");
    trail.push(sceneFull.slice(0, 16));
    const btns = registry["choices"].children.filter(c => typeof c.onclick === "function");
    if(!btns.length) break;
    if(btns.length === 1 && registry["choices"]._text.indexOf("undefined") === -1){
      const verdict = registry["choices"].children[0];
      if(verdict && verdict._html && /verdict/.test(verdict.className)) break;
    }
    // 按关键词选（选项顺序每局随机，不能再按固定下标点）
    let pickIdx = -1;
    if(typeof script === "function"){
      const labels = btns.map(b => String(b.innerHTML).replace(/<[^>]+>/g, ""));
      pickIdx = script(sceneFull, labels);
    }else{
      pickIdx = (i < script.length) ? script[i] : 0;
      i++;
    }
    if(pickIdx < 0) pickIdx = 0;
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
    scoreFull: opened.length ? opened[opened.length - 1] : "",
    pctCount: pcts.length,
    pctSample: pcts.slice(0, 4).join(" "),
    tip: (registry["achTip"]._text || "").replace(/\s+/g, " ").slice(-42),
    steam: steamEl ? steamEl._html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "（无新解锁面板）",
    star: registry["starNote"]._text.replace(/\s+/g, " ").slice(0, 40),
    verdict: box ? (box.className || "") + " | " + (box._html || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").slice(0, 400) : "无",
    ach: registry["achCount"]._text,
    links: registry["links"]._html || "",
    sceneHtml: registry["scene"]._html || "",
    keys: Object.keys(store)
  };
}

(async () => {
  /* 选项顺序每局随机，所以按关键词走，而不是按固定下标 */
  const smart = (scene, labels) => {
    const has = kw => labels.findIndex(l => l.indexOf(kw) >= 0);
    if(/卧铺大巴|sleeper coach|침대버스|夜行バス/.test(scene)) return has("窗帘") >= 0 ? has("窗帘") : 0;
    if(/喊醒所有人|wake everyone|모두를 깨|全員を起こ/.test(scene)) return has("喊醒") >= 0 ? has("喊醒") : 0;
    if(/应急阀|emergency release|비상 밸브|非常解放/.test(scene)) return has("应急阀") >= 0 ? has("应急阀") : 0;
    if(/红色旋钮|red knob|빨간 손잡이|赤いノブ/.test(scene)){
      const k = ["拧", "turn the red", "돌린다", "回す", "转到底"].map(w => has(w)).filter(i => i >= 0);
      return k.length ? k[0] : 0;
    }
    // 突发后的 resume：文案会告诉你绿门在哪一侧、多远
    if(/绿门的位置|green door is:|초록 문은|緑のドアは/.test(scene)){
      const pickOne = (keys) => { for(const k of keys){ const i = has(k); if(i >= 0) return i; } return 0; };
      if(/：左侧|: left|초록 문은 왼쪽|緑のドアは左側/.test(scene)) return pickOne(["左侧", "left tunnel", "왼쪽 터널", "左のトンネル"]);
      if(/：右侧|: right|초록 문은 오른쪽|緑のドアは右側/.test(scene)) return pickOne(["右侧", "right tunnel", "오른쪽 터널", "右のトンネル"]);
      return pickOne(["转身", "Turn around", "돌아서서", "振り返って"]);
    }
    // 车窗边：窗框上沿有一排卡扣 → 找能推开的那扇
    if(/窗框上沿|row of latches|창틀 위쪽|枠の上辺/.test(scene)){
      const i = has("窗框上沿") >= 0 ? has("窗框上沿") : (has("top of the frame") >= 0 ? has("top of the frame") : (has("위쪽") >= 0 ? has("위쪽") : has("上辺")));
      return i >= 0 ? i : 0;
    }
    if(/门“哧|hisses|쉬익|シューッ/.test(scene)) return has("贴着车身") >= 0 ? has("贴着车身") : 0;
    if(/你站在车右侧|You stand on the right|차 오른쪽|車の右側/.test(scene)){
      if(/在你左侧|On your left|왼쪽 터널|左のトンネル/.test(scene)) return has("左侧") >= 0 ? has("左侧") : 0;
      if(/在你右侧|On your right|오른쪽 터널|右のトンネル/.test(scene)) return has("右侧") >= 0 ? has("右侧") : 1;
      return has("转身") >= 0 ? has("转身") : 2;
    }
    if(/红色拉手|red lever|빨간 레버|赤いレバー/.test(scene)) return has("拉下") >= 0 ? has("拉下") : 0;
    return 0;
  };

  const a = await run("zh-CN", smart);
  console.log("【按局面读牌·硬核】");
  console.log("  轨迹:", a.trail.slice(0, 9).join(" → "));
  console.log("  结算:", a.verdict);
  console.log("  成就:", a.ach);
  console.log("  蒸汽面板:", a.steam || "（空）");
  console.log("  星标提示:", a.star || "（空）");

  const b = await run("zh-CN", [0, 2]);
  console.log("【剧本·错误路径】");
  console.log("  轨迹:", b.trail.slice(0, 5).join(" → "));
  console.log("  结算:", b.verdict);

  const c = await run("en-US", smart);
  console.log("【英文环境】");
  console.log("  结算:", c.verdict);

  const d = await run("ko-KR", [0, 0]);
  console.log("【韩语环境】");
  console.log("  结算:", d.verdict.slice(0, 60));

  const e = await run("ja-JP", [0, 0]);
  console.log("【日语环境】");
  console.log("  结算:", e.verdict.slice(0, 60));

  const fakeStats = { players: 40, ach: { survive: 12, first_step: 40, die_smoke: 26, fast60: 3 } };
  const g = await run("zh-CN", smart, { stats: fakeStats });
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
  const t = await run("zh-CN", [0, 0, 0], { noShuffle: true });
  console.log("【90 秒死线】");
  console.log("  轨迹:", t.trail.slice(0, 5).join(" → "));
  console.log("  结算:", t.verdict.slice(0, 70));
  const timeoutOk = /N/.test(t.verdict) && /(90 秒到了|90 секунд|90秒が来た|90 秒|still inside|아직 안에)/.test(t.verdict);
  console.log("  判定:", timeoutOk ? "超时判死 ✅" : "❌ 未按 90 秒判死");

  /* ---------- 突发随机 + 轨迹自证 ----------
     每局都被随机突发事件打断，主线在 resume 处重新分叉；
     这里把每局成绩单里那行载荷按服务端同样的规则验一遍，确认没有一条是"走不通的边"。 */
  const GRAPH = require("./graph.json");
  const JUMP_TARGETS = new Set(Object.values(GRAPH.jumps || {}).flat());
  function checkPath(raw){
    const steps = raw.split(",").map(s => { const i = s.lastIndexOf(":"); return { id: s.slice(0, i), cost: Number(s.slice(i + 1)) }; });
    if(!steps.length) return "空轨迹";
    if(!(steps[0].id in GRAPH.ends)) return "起点不在图里";
    for(let i = 1; i < steps.length; i++){
      const from = steps[i - 1].id, to = steps[i];
      if(/^e\d$/.test(to.id) && to.id in GRAPH.ends){
        if(to.cost !== 0) return `${from}→${to.id} 事件进入成本应为 0`;
        if(!(from in GRAPH.ends)) return `起点不在图里 ${from}`;
        continue;
      }
      // 突发零成本插叙，接回时记原动作成本：必须是某条真实指向 to 的边的成本
      if(/^e\d$/.test(from) && !/^e\d$/.test(to.id)){
        const sources = Object.keys(GRAPH.jumps || {}).filter(p => (GRAPH.jumps[p] || []).indexOf(to.id) >= 0);
        const targets = [to.id].concat(sources);
        const inbound = Object.keys(GRAPH.edges).some(p => targets.some(t => {
          const b = GRAPH.edges[p] && GRAPH.edges[p][t];
          return b && b.indexOf(to.cost) >= 0;
        }));
        if(!inbound) return `${from}→${to.id} 突发接回成本不对`;
        continue;
      }
      if(to.id === "d_smoke_generic" || to.id === "d_timeout"){
        if(!(from in GRAPH.ends) || !(to.id in GRAPH.ends)) return `状态判死节点不在图里 ${from}→${to.id}`;
        continue;
      }
      const allowed = GRAPH.edges[from] && GRAPH.edges[from][to.id];
      if(!allowed || allowed.indexOf(to.cost) < 0){
        const outs = GRAPH.edges[from] || {};
        const jumpOk = JUMP_TARGETS.has(to.id) && Object.keys(outs).some(k => outs[k].indexOf(to.cost) >= 0);
        if(!jumpOk) return `${from}→${to.id}(${to.cost}s) 非法边`;
      }
    }
    const kind = GRAPH.ends[steps[steps.length - 1].id];
    if(!kind) return "终点不在图里";
    return null;
  }

  let alive = 0, dead = 0, badPath = null, sawEvent = 0, regions = new Set(), kwRuns = 0;
  const times = [];
  for(let i = 0; i < 30; i++){
    const r = await run("zh-CN", smart);
    if(/class="kw"/.test(r.sceneHtml)) kwRuns++;
    const mt = /用时 (\d+) 秒/.exec(r.verdict); if(mt) times.push(+mt[1]);
    const m = /<!-- TFE2 [^>]*path=([a-z0-9_:,\-]+) -->/.exec(decodeURIComponent(r.scoreFull));
    if(r.verdict.indexOf("verdict good") >= 0) alive++; else dead++;
    if(/,\s*e\d:/.test(m ? "," + m[1] : "")) sawEvent++;
    if(m){
      const err = checkPath(m[1]);
      if(err && !badPath) badPath = err + " | " + m[1];
      m[1].split(",").forEach(s => { const id = s.slice(0, s.lastIndexOf(":")); if(id === "resume") regions.add("resume"); if(/^e\d$/.test(id)) regions.add(id); });
    }
  }
  console.log("【随机 30 局 · 突发即分支】");
  console.log("  生还/死亡:", alive, "/", dead);
  console.log("  出现突发的局数:", sawEvent, " 触及节点:", [...regions].sort().join(" ") || "（无）");
  console.log("  轨迹自证:", badPath ? "❌ " + badPath : "30 局全部合法 ✅");

  /* 纯随机乱按：用来量"这游戏是不是根本赢不了" */
  let rAlive = 0, rBad = null, evCount = 0;
  const RAND = (s, labels) => Math.floor(Math.random() * labels.length);
  for(let i = 0; i < 60; i++){
    const r = await run("zh-CN", RAND);
    if(r.verdict.indexOf("verdict good") >= 0) rAlive++;
    const m = /<!-- TFE2 [^>]*path=([a-z0-9_:,\-]+) -->/.exec(decodeURIComponent(r.scoreFull));
    if(m){
      if(/,e\d:/.test("," + m[1])) evCount++;
      const err = checkPath(m[1]);
      if(err && !rBad) rBad = err;
    }
  }
  console.log("【纯随机乱按 60 局】生还:", rAlive, " 含突发:", evCount, " 非法边:", rBad || "无 ✅");

  /* 读牌策略 60 局的死因分布：调平衡用，也确认突发没有把胜率吃到 0 */
  const causes = {};
  let sAlive = 0, sTimeout = 0;
  for(let i = 0; i < 60; i++){
    const r = await run("zh-CN", smart);
    if(/class="kw"/.test(r.sceneHtml)) kwRuns++;
    const mt = /用时 (\d+) 秒/.exec(r.verdict); if(mt) times.push(+mt[1]);
    if(r.verdict.indexOf("verdict good") >= 0){ sAlive++; continue; }
    const cause = (r.verdict.match(/评级是 N。([^。]{0,12})/) || [,"其它"])[1];
    causes[cause] = (causes[cause] || 0) + 1;
    if(/90 秒到了/.test(r.verdict)) sTimeout++;
  }
  console.log("【读牌 60 局】生还:", sAlive, " 超时:", sTimeout, " 死因:", Object.entries(causes).map(([k,v]) => k + "×" + v).join(" / "));
  times.sort((a,b)=>a-b);
  console.log("【用时分布】n=", times.length, " 最小:", times[0], " 中位:", times[Math.floor(times.length/2)], " 最大:", times[times.length-1]);
  console.log("【关键词红字】出现局数:", kwRuns + "/90", kwRuns ? "✅" : "❌ 无");
})().catch(err => { console.error("RUNTIME ERROR:", err); process.exit(1); });