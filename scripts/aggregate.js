/**
 * 从 issues 汇总全球达成率 → stats.json
 * 规则：每条带 TFE 标记的 issue 视为一次提交，按 issue 作者去重取并集（一个账号只算一位玩家）。
 * 不需要数据库、不需要服务器，只用仓库自带的 GITHUB_TOKEN。
 */
const fs = require("fs");

const REPO = process.env.GITHUB_REPOSITORY || "dujeongil-galaxy/tunnel-fire-escape-sim";
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
const MARK = /<!--\s*TFE:ach=([a-z0-9_,\s]*)\s*-->/i;

const VALID = new Set(JSON.parse(fs.readFileSync("achievements.json", "utf8")));

async function api(path) {
  const r = await fetch("https://api.github.com" + path, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: "Bearer " + TOKEN,
      "User-Agent": "tfe-stats-aggregator"
    }
  });
  if (!r.ok) throw new Error(path + " → HTTP " + r.status);
  return r.json();
}

/** 拉取所有 Star 过本仓库的公开账号（这是唯一的"是否 Star"证据来源） */
async function stargazers() {
  const set = new Set();
  for (let page = 1; page <= 40; page++) {
    const batch = await api(`/repos/${REPO}/stargazers?per_page=100&page=${page}`);
    if (!batch.length) break;
    batch.forEach(u => u && u.login && set.add(u.login.toLowerCase()));
    if (batch.length < 100) break;
  }
  return set;
}

(async () => {
  const stars = await stargazers();
  const players = new Map(); // login -> Set(achId)
  let page = 1, scanned = 0, skipped = 0;

  for (;;) {
    const batch = await api(`/repos/${REPO}/issues?state=all&per_page=100&page=${page}`);
    if (!batch.length) break;
    for (const it of batch) {
      if (it.pull_request) continue;
      const m = MARK.exec(it.body || "");
      if (!m) continue;
      scanned++;
      const login = (it.user && it.user.login || "").toLowerCase();
      if (!login) continue;
      if (!stars.has(login)) { skipped++; continue; }   // 没 Star → 不计入
      const set = players.get(login) || new Set();
      m[1].split(",").map(s => s.trim()).filter(s => VALID.has(s)).forEach(s => set.add(s));
      players.set(login, set);
    }
    if (batch.length < 100) break;
    page++;
    if (page > 30) break;
  }

  const ach = {};
  VALID.forEach(id => { ach[id] = 0; });
  players.forEach(set => set.forEach(id => { ach[id] = (ach[id] || 0) + 1; }));

  const out = {
    players: players.size,
    reports: scanned,
    stars: stars.size,
    skippedNoStar: skipped,
    ach: ach,
    updated: new Date().toISOString().slice(0, 10)
  };
  fs.writeFileSync("stats.json", JSON.stringify(out, null, 2) + "\n");
  console.log(`汇总完成：${scanned} 条提交 / ${stars.size} 个 Star / 计入 ${players.size} 位玩家 / 未 Star 忽略 ${skipped} 条`);
})();