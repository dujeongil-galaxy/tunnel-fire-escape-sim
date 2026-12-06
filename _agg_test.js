/* 用假数据验证 aggregate.js 的去重与并集逻辑（不联网） */
const fs = require("fs");
const path = require("path");

const issues = [
  { user: { login: "Alice" }, body: "<!-- TFE:ach=first_step,survive -->\n..." },
  { user: { login: "alice" }, body: "<!-- TFE:ach=survive,fast60 -->\n..." },      // 同人，应取并集
  { user: { login: "Bob" },   body: "<!-- TFE:ach=first_step,die_smoke -->\n..." },
  { user: { login: "Eve" },   body: "我来提个 bug，顺便聊聊。" },                      // 无标记，忽略
  { user: { login: "Mallory" }, body: "<!-- TFE:ach=first_step,HACKED_ID -->\n..." }, // 非法 id，过滤
  { pull_request: {}, user: { login: "PR" }, body: "<!-- TFE:ach=survive -->" }      // PR，忽略
];

const calls = [];
globalThis.fetch = async (url) => {
  calls.push(url);
  const page = Number(new URL(url).searchParams.get("page") || 1);
  const batch = page === 1 ? issues : [];
  return { ok: true, json: async () => batch };
};

const tmp = path.join(__dirname, "_tmp_agg");
fs.mkdirSync(tmp, { recursive: true });
process.chdir(tmp);
fs.copyFileSync("../achievements.json", "achievements.json");

(async () => {
  await import("file://" + path.join(__dirname, "scripts/aggregate.js").replace(/\\/g, "/"));
  await new Promise(r => setTimeout(r, 150));
  const out = JSON.parse(fs.readFileSync(path.join(tmp, "stats.json"), "utf8"));
  const ok = out.players === 3 && out.ach.first_step === 3 && out.ach.survive === 1
    && out.ach.fast60 === 1 && out.ach.die_smoke === 1 && out.ach.HACKED_ID === undefined;
  console.log("玩家数:", out.players, "（期望 3）");
  console.log("first_step:", out.ach.first_step, "（期望 3）");
  console.log("survive:", out.ach.survive, "（期望 1：Alice/alice 同一人，已合并）");
  console.log("fast60:", out.ach.fast60, "（期望 1）");
  console.log("非法 id 已过滤:", out.ach.HACKED_ID === undefined);
  console.log(ok ? "✅ 聚合逻辑正确" : "❌ 聚合逻辑有问题");
})();