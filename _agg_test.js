/* 用假数据验证 aggregate.js：Star 校验 + 按人去重 + 非法 id 过滤（不联网） */
const fs = require("fs");
const path = require("path");

const issues = [
  { user: { login: "Alice" }, body: "<!-- TFE:ach=first_step,survive -->\n..." },
  { user: { login: "alice" }, body: "<!-- TFE:ach=survive,fast60 -->\n..." },      // 同人，取并集
  { user: { login: "Bob" },   body: "<!-- TFE:ach=first_step,die_smoke -->\n..." },
  { user: { login: "Mallory" }, body: "<!-- TFE:ach=first_step,completionist -->\n..." }, // 没 Star → 不计入
  { user: { login: "Eve" },   body: "顺便聊聊。" },                                  // 无标记
  { pull_request: {}, user: { login: "PR" }, body: "<!-- TFE:ach=survive -->" }     // PR
];

const stars = [{ login: "Alice" }, { login: "Bob" }];   // 只有这两位 Star 过

const calls = [];
globalThis.fetch = async (url) => {
  calls.push(url);
  const u = new URL(url);
  if (u.pathname.endsWith("/stargazers")) {
    const page = Number(u.searchParams.get("page") || 1);
    return { ok: true, json: async () => (page === 1 ? stars : []) };
  }
  const page = Number(u.searchParams.get("page") || 1);
  return { ok: true, json: async () => (page === 1 ? issues : []) };
};

const tmp = path.join(__dirname, "_tmp_agg");
fs.mkdirSync(tmp, { recursive: true });
process.chdir(tmp);
fs.copyFileSync("../achievements.json", "achievements.json");

(async () => {
  await import("file://" + path.join(__dirname, "scripts/aggregate.js").replace(/\\/g, "/"));
  await new Promise(r => setTimeout(r, 200));
  const out = JSON.parse(fs.readFileSync(path.join(tmp, "stats.json"), "utf8"));
  const checks = [
    ["玩家数 2（Mallory 没 Star 被剔除）", out.players === 2],
    ["first_step 2", out.ach.first_step === 2],
    ["survive 1（Alice/alice 同一人）", out.ach.survive === 1],
    ["fast60 1", out.ach.fast60 === 1],
    ["die_smoke 1", out.ach.die_smoke === 1],
    ["completionist 0（来自未 Star 账号）", out.ach.completionist === 0],
    ["记录了被忽略条数", out.skippedNoStar === 1],
    ["非法 id 无残留", out.ach.HACKED_ID === undefined]
  ];
  checks.forEach(([n, ok]) => console.log((ok ? "✅ " : "❌ ") + n));
  console.log(checks.every(c => c[1]) ? "全部通过" : "❌ 有失败项");
})();