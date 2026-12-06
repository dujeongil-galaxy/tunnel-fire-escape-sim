/**
 * 从 issues 汇总全球成绩 → stats.json
 *
 * 设计原则（重要）：成绩不是玩家"填"的，是这一局"跑"出来的。
 * 客户端只提交这条轨迹：<!-- TFE2 d=hard s=123 t=64 sm=41 r=SR path=start:0,look:6,... -->
 * 服务端据此逐条核验，任何一条不过就整条作废：
 *
 *   1. issue 创建后没被编辑过（GitHub 服务端时间戳，客户端伪造不了）
 *   2. 正文严格等于这一行载荷，多一个字都不收
 *   3. path 每一步都必须是 graph.json 里真实存在的边，成本也必须对得上
 *   4. 用时 = 轨迹上各步成本之和，且 ≤ 90 秒
 *   5. 评级按用时和烟气反算，和提交的对不上就作废
 *   6. 成就由服务端从轨迹重算，不采信客户端传来的成就列表
 *
 * 另外仍按 issue 作者去重，且只有 Star 过仓库的账号才计入。
 */
const fs = require("fs");

const REPO = process.env.GITHUB_REPOSITORY || "dujeongil-galaxy/tunnel-fire-escape-sim";
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;

const GRAPH = JSON.parse(fs.readFileSync("graph.json", "utf8"));
// redirect 会把这些节点当成"落点"，成本沿用触发它的那个选项
const JUMP_TARGETS = new Set(Object.values(GRAPH.jumps || {}).flat());
const VALID = new Set(JSON.parse(fs.readFileSync("achievements.json", "utf8")));
const CAP = GRAPH.timeCap || 90;

/* 严格载荷：整条正文必须就是这一个注释，前后不能有别的字符 */
const PAYLOAD = /^<!-- TFE2 d=(easy|normal|hard) s=(\d{1,10}) t=(\d{1,3}) sm=(\d{1,3}) r=(N|R|SR|SSR) path=([a-z0-9_:,\-]+) -->$/;

async function api(path, opts) {
  const o = opts || {};
  const r = await fetch("https://api.github.com" + path, {
    method: o.method || "GET",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: "Bearer " + TOKEN,
      "User-Agent": "tfe-stats-aggregator",
      ...(o.body ? { "Content-Type": "application/json" } : {})
    },
    ...(o.body ? { body: JSON.stringify(o.body) } : {})
  });
  if (!r.ok) throw new Error(path + " → HTTP " + r.status);
  return o.method && o.method !== "GET" ? r.json().catch(() => ({})) : r.json();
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

/** 校验一条提交，返回 {ok, ach:Set, t, sm, grade} */
function verify(it) {
  const body = (it.body || "").trim();
  const m = PAYLOAD.exec(body);
  if (!m) return { ok: false, why: "正文不是标准载荷（被手改过或不是本游戏生成）" };

  const [, diff, , tRaw, smRaw, grade, pathRaw] = m;
  const t = Number(tRaw), sm = Number(smRaw);

  // 1. 被编辑过就作废：GitHub 的时间戳拿不到假
  if (it.updated_at && it.created_at && it.updated_at !== it.created_at) {
    return { ok: false, why: "issue 被编辑过" };
  }

  if (t > CAP) return { ok: false, why: `用时 ${t}s 超过 ${CAP}s 硬上限` };
  if (sm > 100) return { ok: false, why: "烟气浓度越界" };

  // 2. 轨迹合法性
  const steps = pathRaw.split(",").map(s => {
    const i = s.lastIndexOf(":");
    return { id: s.slice(0, i), cost: Number(s.slice(i + 1)) };
  });
  if (!steps.length || steps.some(s => !s.id || !Number.isFinite(s.cost))) {
    return { ok: false, why: "轨迹格式错误" };
  }
  if (!(steps[0].id in GRAPH.ends)) return { ok: false, why: "轨迹起点不在图里" };

  let sum = 0;
  for (let i = 1; i < steps.length; i++) {
    const from = steps[i - 1].id, to = steps[i];
    // 突发事件是插叙节点：任意存活节点都可能被随机插入，进入本身不计时（成本 0）
    if (/^e\d$/.test(to.id) && to.id in GRAPH.ends) {
      if (to.cost !== 0) return { ok: false, why: `突发事件进入成本应为 0：${from} → ${to.id} (${to.cost}s)` };
      if (!(from in GRAPH.ends)) return { ok: false, why: `轨迹起点不在图里：${from}` };
      continue;
    }
    // 突发结束后的"接回"：事件零成本插在被中断节点之前，接回时把原动作成本记回去。
    // 所以接回成本必须是"某条真实指向 to 的边"的成本——不可能是玩家凭空捏的数。
    if (/^e\d$/.test(from) && !/^e\d$/.test(to.id)) {
      // 若接回点是 redirect 落点（如 driver_helps），成本沿用其来源节点的入边成本
      const sources = Object.keys(GRAPH.jumps || {}).filter(p => (GRAPH.jumps[p] || []).indexOf(to.id) >= 0);
      const targets = [to.id].concat(sources);
      const inbound = Object.keys(GRAPH.edges).some(p => targets.some(t => {
        const b = GRAPH.edges[p] && GRAPH.edges[p][t];
        return b && b.indexOf(to.cost) >= 0;
      }));
      if (!inbound) {
        return { ok: false, why: `突发接回成本不对：${from} → ${to.id} (${to.cost}s)` };
      }
      sum += to.cost;
      continue;
    }
    // 意识归零/超时是状态判死，不是路线选择：可以从任何节点触发
    if (to.id === "d_smoke_generic" || to.id === "d_timeout") {
      if (!(from in GRAPH.ends) || !(to.id in GRAPH.ends)) {
        return { ok: false, why: `状态判死节点不在图里：${from} → ${to.id}` };
      }
      sum += to.cost;
      continue;
    }
    const allowed = GRAPH.edges[from] && GRAPH.edges[from][to.id];
    if (!allowed || allowed.indexOf(to.cost) < 0) {
      // redirect 造成的状态跳转：成本沿用刚点的那一项。玩家在 from 点了某个成本为 cost 的选项，
      // 那条边通向的节点 render 时被 redirect 换成了 to，所以只要 from 有同成本的出边就成立。
      if (JUMP_TARGETS.has(to.id)) {
        const outs = GRAPH.edges[from] || {};
        const same = Object.keys(outs).some(k => outs[k].indexOf(to.cost) >= 0);
        if (same) { sum += to.cost; continue; }
      }
      return { ok: false, why: `不存在的路线：${from} → ${to.id} (${to.cost}s)` };
    }
    sum += to.cost;
  }
  if (sum !== t) return { ok: false, why: `用时对不上：轨迹 ${sum}s，声称 ${t}s` };

  const last = steps[steps.length - 1].id;
  const kind = GRAPH.ends[last];
  if (!kind) return { ok: false, why: "终点不在图里" };

  // 3. 评级反算
  const alive = kind === "good";
  let expect;
  if (!alive) expect = "N";
  else if (t <= 60 && sm < 25) expect = "SSR";
  else if (t <= 75 && sm < 50) expect = "SR";
  else expect = "R";
  if (expect !== grade) return { ok: false, why: `评级不符：应为 ${expect}，声称 ${grade}` };

  // 4. 成就由服务端从轨迹重算（不采信客户端）
  const seen = new Set(steps.map(s => s.id));
  const gain = new Set();
  if (steps.length > 1) gain.add("first_step");
  if (alive) gain.add("survive");
  if (alive && diff === "easy") gain.add("survive_easy");
  if (alive && diff === "hard") gain.add("survive_hard");
  if (alive && t <= 60) gain.add("fast60");
  if (seen.has("door_open")) gain.add("valve_master");
  if (seen.has("push_window")) gain.add("window_master");
  if (seen.has("out_window")) gain.add("ext_master");
  if (seen.has("let_others")) gain.add("last_out");
  if (seen.has("driver_helps")) gain.add("good_driver");
  if (seen.has("no_hammer")) gain.add("no_hammer");
  if (sm >= 85) gain.add("high_smoke");
  if (seen.has("look_back")) gain.add("die_look_back");
  const mapped = GRAPH.endAch && GRAPH.endAch[last];
  if (!alive && mapped) gain.add(mapped);

  [...gain].forEach(id => { if (!VALID.has(id)) gain.delete(id); });
  return { ok: true, ach: gain, t, sm, grade };
}

(async () => {
  const stars = await stargazers();
  const players = new Map(); // login -> {ach:Set, best:[t,sm,grade]}
  let page = 1, scanned = 0, accepted = 0, skippedNoStar = 0, rejected = 0;

  for (;;) {
    const batch = await api(`/repos/${REPO}/issues?state=all&per_page=100&page=${page}`);
    if (!batch.length) break;
    for (const it of batch) {
      if (it.pull_request) continue;
      if (!/TFE2/.test(it.body || "")) continue;
      scanned++;
      const login = (it.user && it.user.login || "").toLowerCase();
      if (!login) continue;
      if (!stars.has(login)) { skippedNoStar++; continue; }

      const v = verify(it);
      if (!v.ok) {
        rejected++;
        console.log(`✗ #${it.number} ${login}: ${v.why}`);
        continue;
      }
      accepted++;
      const rec = players.get(login) || { ach: new Set(), subs: [] };
      v.ach.forEach(id => rec.ach.add(id));
      rec.subs.push({
        n: it.number,
        t: v.t, sm: v.sm, grade: v.grade,
        at: Date.parse(it.created_at || 0) || 0,
        open: it.state !== "closed"
      });
      players.set(login, rec);
    }
    if (batch.length < 100) break;
    page++;
    if (page > 30) break;
  }

    /* 同一账号多次提交：只留最好的一条，其余按「被取代」处理——关闭 issue 并留言
   * 判优顺序：用时短者优先，用时相同则烟气低者优先，再相同则更早提交的保留 */
  players.forEach(rec => {
    rec.subs.sort((a, b) => a.t - b.t || a.sm - b.sm || a.at - b.at);
    rec.best = rec.subs[0] || null;
    rec.old = rec.subs.slice(1);
  });

  /* 真正的「删除旧记录」：把被取代的提交关掉（保留证据，不再计入排行榜与玩家数） */
  const WRITE = process.env.TFE_NO_WRITE ? false : true;
  let superseded = 0;
  async function retire(it, winner) {
  if (!it.open) return;                       // 已经关过就不重复操作（也避免触发死循环）
  if (!WRITE) return;
  const body = winner
    ? `已被同一账号的新提交 #${winner.n} 取代（${winner.t} 秒 / 烟气 ${winner.sm}%）。本条的旧成绩不再计入排行榜。`
    : "";
  try {
    await api(`/repos/${REPO}/issues/${it.n}`, { method: "PATCH", body: { state: "closed" } });
    if (body) await api(`/repos/${REPO}/issues/${it.n}/comments`, { method: "POST", body: { body } });
    superseded++;
  } catch (e) {
    console.log(`! #${it.n} 关闭失败：${e.message}`);
  }
}
  for (const [, rec] of players) {
    for (const old of rec.old) await retire(old, rec.best);
  }

const ach = {};
  VALID.forEach(id => { ach[id] = 0; });
  players.forEach(rec => rec.ach.forEach(id => { ach[id] = (ach[id] || 0) + 1; }));

  // 排行榜：先按用时，再按烟气
  const board = [...players.entries()]
    .filter(([, r]) => r.best)
    .map(([login, r]) => ({ u: login, t: r.best.t, sm: r.best.sm, r: r.best.grade }))
    .sort((a, b) => a.t - b.t || a.sm - b.sm)
    .slice(0, 50);

  const out = {
    players: players.size,
    reports: accepted,
    rejected: rejected,
    scanned: scanned,
    superseded: superseded,
    stars: stars.size,
    skippedNoStar: skippedNoStar,
    ach: ach,
    board: board,
    updated: new Date().toISOString().slice(0, 10)
  };
  fs.writeFileSync("stats.json", JSON.stringify(out, null, 2) + "\n");
  console.log(`汇总完成：扫描 ${scanned} / 计入 ${accepted} / 作废 ${rejected} / ${stars.size} 个 Star / 未 Star 忽略 ${skippedNoStar} / 玩家 ${players.size}`);
})();