/**
 * 从 assets/engine.js 里抽出剧本图 G，导出 graph.json。
 * graph.json 是服务端的“路线合法性”依据：只认这张图里真实存在的边和成本，
 * 玩家提交的 path 走不通就直接作废。
 *
 * 用法：node scripts/graph-dump.js    （改了 G 就要重跑并提交 graph.json）
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SRC = fs.readFileSync(path.join(__dirname, "..", "assets", "engine.js"), "utf8");
/* 从 TIME_SCALE 开始截取：graph.json 里的成本必须与引擎实际扣的秒数同口径 */
const start = SRC.indexOf("var TIME_SCALE =");
const endMark = '/* ---------------- HUD ---------------- */';
const end = SRC.indexOf(endMark);
if (start < 0 || end < 0) throw new Error("找不到剧本图 G 的起止位置，engine.js 结构变了？");
const slice = SRC.slice(start, end + endMark.length);

const sandbox = {
  RUN: null,
  R: () => 0.5,
  pick: a => a[0],
  P: { ach: Array.from({ length: 23 }, () => ["", ""]) },
  console
};
vm.createContext(sandbox);
vm.runInContext("var RUN = null;\n" + slice + "\nthis.G = G;", sandbox);
const G = sandbox.G || vm.runInContext("G", sandbox);

/** 枚举所有可能影响选项函数的车况组合 */
function combos() {
  const out = [];
  for (const helper of [true, false])
    for (const hammer of ["ok", "tied", "gone"])
      for (const winOpen of [0, 1, 2])
        for (const doorState of ["ok", "jam", "dead"])
          for (const valveOk of [true, false])
            for (const crossSide of ["left", "right", "behind"])
              for (const driver of ["fled", "calling", "helping"])
                for (const lit of [true, false])
                  for (const carried of [true, false])
                    for (const region of ["car", "door", "win", "tunnel"])
                    out.push({
                      helper, hammer, winOpen, doorState, valveOk, crossSide, driver, lit, carried, region,
                      window: winOpen > 0,
                      seat: 0, smokeRate: 1, glow: true, path: [], eventsFired: 0, eventCap: 2,
                      flags: {}
                    });
  return out;
}

const edges = {};
const ends = {};
const jumps = {};   // 状态跳转：render 时 redirect 直接换节点，成本沿用刚才点的那一项
const nodes = Object.keys(G).filter(k => !k.startsWith("d_wait_driver.v"));

for (const id of nodes) {
  const g = G[id];
  ends[id] = g.end ? "good" : (g.dead ? "dead" : "walk");
  edges[id] = {};
}

for (const RUN of combos()) {
  sandbox.RUN = RUN;
  for (const id of nodes) {
    const g = G[id];
    const list = typeof g.ch === "function" ? g.ch() : g.ch;
    if (Array.isArray(list)) {
      for (const c of list) {
        if (!c || !c.n || !(c.n in G)) continue;
        const bucket = edges[id][c.n] = edges[id][c.n] || [];
        const sec = Math.round(c.cost * sandbox.TIME_SCALE);
        if (bucket.indexOf(sec) < 0) bucket.push(sec);
      }
    }
    // 死节点也可能有 redirect（例如"等司机"在司机帮忙时会转成 driver_helps），必须放在 continue 之外
    if (typeof g.redirect === "function") {
      const r = g.redirect();
      if (r && r in G) {
        const bucket = edges[id][r] = edges[id][r] || [];
        if (bucket.indexOf(0) < 0) bucket.push(0);
        const jb = jumps[id] = jumps[id] || [];
        if (jb.indexOf(r) < 0) jb.push(r);
      }
    }
  }
}

const out = { timeCap: 90, ends, edges, jumps };

// 顺带把结局 → 成就 的映射也导出去，服务端重算成就要用
const emStart = SRC.indexOf("var END_MAP = {");
const emEnd = SRC.indexOf("};", emStart);
if (emStart > 0 && emEnd > 0) {
  const em = SRC.slice(emStart, emEnd + 2);
  vm.runInContext(em + "\nthis.END_MAP = END_MAP;", sandbox);
  out.endAch = sandbox.END_MAP || vm.runInContext("END_MAP", sandbox);
}

fs.writeFileSync(path.join(__dirname, "..", "graph.json"), JSON.stringify(out, null, 2) + "\n");
const n = Object.keys(edges).reduce((a, k) => a + Object.keys(edges[k]).length, 0);
console.log(`graph.json 已生成：${Object.keys(edges).length} 个节点 / ${n} 条边`);