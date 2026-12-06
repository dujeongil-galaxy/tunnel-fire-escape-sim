/* 用假数据验证 aggregate.js 的服务端校验（不联网）
   重点验证：手改作废 / 编辑作废 / 假路线作废 / 用时对不上作废 / 评级反算 / 成就服务端重算 */
const fs = require("fs");
const path = require("path");

const G = JSON.parse(fs.readFileSync(path.join(__dirname, "graph.json"), "utf8"));

/* 从图里搜出一条真路线：start → look → alarm → at_door … → safe */
const route = ["start", "look", "alarm", "valve", "door_open", "tunnel", "cross", "safe"];
const steps = [{ id: "start", cost: 0 }];
for (let i = 1; i < route.length; i++) {
  const costs = G.edges[route[i - 1]][route[i]];
  if (!costs) throw new Error(`测试路线断在 ${route[i - 1]} → ${route[i]}`);
  steps.push({ id: route[i], cost: costs[0] });
}
const total = steps.slice(1).reduce((a, s) => a + s.cost, 0);
const pathStr = steps.map(s => `${s.id}:${s.cost}`).join(",");

function payload(over) {
  const o = Object.assign({ d: "normal", s: "12345", t: total, sm: 44, r: "SR", path: pathStr }, over);
  return `<!-- TFE2 d=${o.d} s=${o.s} t=${o.t} sm=${o.sm} r=${o.r} path=${o.path} -->`;
}
const now = "2026-12-06T00:00:00Z";
function issue(login, body, extra) {
  return Object.assign({ number: 1, user: { login }, body, created_at: now, updated_at: now }, extra || {});
}

const issues = [
  issue("Alice", payload()),                                      // 合法
  issue("alice", payload({ t: total, r: "R" })),                  // 同人 + 评级不符 → 作废
  issue("Bob", payload({ path: "start:0,sleep:70,teleport:1,safe:1" })), // 假路线 → 作废
  issue("Carol", payload({ t: total + 5 })),                      // 用时对不上 → 作废
  issue("Dave", payload(), { updated_at: "2026-12-06T00:10:00Z" }), // 编辑过 → 作废
  issue("Erin", "我自己跑的，成绩 60 秒！"),                        // 手写 → 作废
  issue("Mallory", payload()),                                    // 没 Star → 不计入
  issue("Frank", payload(), { number: 100 }),                     // 同人第一次提交
  issue("Frank", payload(), { number: 101 }),                     // 同人第二次提交 → 旧条被关闭
  { pull_request: {}, user: { login: "PR" }, body: payload() }    // PR → 忽略
];

const stars = ["Alice", "Bob", "Carol", "Dave", "Erin", "Frank"].map(login => ({ login }));

globalThis.fetch = async (url) => {
  const u = new URL(url);
  if (u.pathname.endsWith("/stargazers")) {
    return { ok: true, json: async () => (Number(u.searchParams.get("page") || 1) === 1 ? stars : []) };
  }
  return { ok: true, json: async () => (Number(u.searchParams.get("page") || 1) === 1 ? issues : []) };
};

const tmp = path.join(__dirname, "_tmp_agg");
fs.mkdirSync(tmp, { recursive: true });
process.chdir(tmp);
fs.copyFileSync(path.join(__dirname, "achievements.json"), "achievements.json");
fs.copyFileSync(path.join(__dirname, "graph.json"), "graph.json");

(async () => {
  await import("file://" + path.join(__dirname, "scripts/aggregate.js").replace(/\\/g, "/"));
  await new Promise(r => setTimeout(r, 300));
  const out = JSON.parse(fs.readFileSync(path.join(tmp, "stats.json"), "utf8"));
  const checks = [
    ["Alice 与 Frank 计入（2 位玩家，Frank 的重复提交不另算）", out.players === 2],
    ["4 条作废（评级/假路线/用时/编辑）", out.rejected === 4],
    ["手写正文根本没被当成提交（扫描 8 条，不含手写）", out.scanned === 8],
    ["Mallory 未 Star 被单列", out.skippedNoStar === 1],
    ["survive 只算 2（Alice + Frank，同人 a/A 去重）", out.ach.survive === 2],
    ["valve_master 由服务端从轨迹推出", out.ach.valve_master === 2],
    ["best 记录出现在排行榜", Array.isArray(out.board) && out.board[0] && out.board[0].u === "alice"],
    ["非法成就无法注入", out.ach.completionist === 0],
    ["同人二次提交只上榜一条（Frank）", out.board.filter(b => b.u === "frank").length === 1],
    ["被取代的旧提交被关闭", out.superseded >= 1]
  ];
  checks.forEach(([n, ok]) => console.log((ok ? "✅ " : "❌ ") + n));
  console.log(checks.every(c => c[1]) ? "全部通过" : "❌ 有失败项");
})();