/* 计时口径校验：实测多局提交载荷，确保「用时 = 轨迹成本之和 = 账本之和」。
   并做故障注入：把引擎改回旧口径必须判红。
   用法：node scripts/verify-time.cjs */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const CACHE = process.env.TFE_CACHE_DIR || 'D:/WorkBuddy-Cache/tmp';
const ENGINE = fs.readFileSync(path.join(ROOT, 'assets', 'engine.js'), 'utf8');
const ENGN = ENGINE.replace(/\r\n/g, '\n');
const SMOKE = fs.readFileSync(path.join(ROOT, '_smoke.js'), 'utf8');
let fails = 0;
function ok(cond, name, detail) {
  if (cond) console.log('  ✅ ' + name);
  else { fails++; console.log('  ❌ ' + name + (detail ? ' — ' + detail : '')); }
}

console.log('【静态口径】');
ok(ENGN.includes('var stepCost = Math.round((c.cost || 0) * TIME_SCALE);'), '动作成本统一按折算秒数入账');
ok(ENGN.includes('lastCost = Math.min(stepCost, Math.max(0, left));'), '超时只扣剩余额度');
ok(!/S\.t\s*\+=\s*Math\.round\(11\s*\*\s*TIME_SCALE\)/.test(ENGN), '突发不再偷偷扣时间');
ok(!/S\.t\s*=\s*Math\.min\(TIME_CAP,\s*S\.t\s*\+/.test(ENGN), '犹豫不再偷偷改时间预算');
ok(ENGN.includes('wait = Math.max(1, Math.min(wait, 60, left));'), '决策窗不超剩余预算');
ok(!/Math\.max\(15,\s*Math\.min\(wait/.test(ENGN), '不再用 15 秒下限覆盖预算上限');
ok(ENGN.includes('cancelPendingArm();\n  if(g.redirect)'), '换步时撤销残留计时器');
ok(ENGN.includes('stopTimer(); stopTyping(); cancelPendingArm();'), '点击动作时撤销残留计时器');
ok(ENGN.includes('function start(){\n  stopTimer(); stopTyping(); cancelPendingArm();'), '开局时撤销残留计时器');
ok(ENGN.includes('pendingArm = setTimeout('), '缓冲计时器有可撤销的句柄');

console.log('【突发事件 · 提示与接回】');
ok(ENGN.includes('function decorate(text)') && ENGN.includes("curIsEvent ? '<div class=\"event\"><b>'"),
  '突发事件真正渲染 .event 标识（过去只留样式不用）');
ok(ENGN.includes('UI.eventTag || "突 发"'), '突发标识取四语文案 eventTag');
ok(ENGN.includes('RUN.pendingNode = id;') && ENGN.includes('RUN.pendingCost = lastCost;'),
  '插叙前记下原目标节点与动作成本');
ok(ENGN.includes('G.resume = {redirect:function()') && ENGN.includes('RUN.pendingNode = null; RUN.pendingCost = 0;'),
  '事件接回原目标而非 resume 通用选项');
ok(ENGN.includes('RUN.path.push(id + ":" + (g.ev ? 0 : lastCost))'), '事件进入恒为 0，不吞动作成本');
ok(!/G\.e\d[\s\S]{0,400}?RUN\.hammer = "ok"/.test(ENGN), '事件不再随机还原被撞掉的锤子');
ok(!/G\.e\d[\s\S]{0,400}?RUN\.window = true/.test(ENGN), '事件不再随机还原被压死的逃生窗');
ok(!/G\.e\d[\s\S]{0,400}?RUN\.helper = true/.test(ENGN), '事件不再随机还原被拖走的帮手');
ok(ENGN.includes('if(RUN.winOpen > 0){ RUN.winOpen--; RUN.window = RUN.winOpen > 0; }'),
  '二次爆燃实打实烧坏一扇逃生窗（影响主线）');
ok(ENGN.includes('RUN.window ? UI.winYes : UI.winNo'), 'HUD 用「可开启/钢化玻璃」明确提示窗类型');

/* graph.json 必须由当前引擎重建，不能停留在旧口径 */
console.log('【图数据同步】');
const graphPath = path.join(ROOT, 'graph.json');
const before = fs.readFileSync(graphPath, 'utf8');
execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'graph-dump.js')], { cwd: ROOT, stdio: 'pipe' });
const after = fs.readFileSync(graphPath, 'utf8');
ok(before === after, 'graph.json 与引擎一致（重建后逐字节相同）');
const G = JSON.parse(after);
ok(JSON.stringify(G.edges.start.look) === '[4]' && JSON.stringify(G.edges.start.sleep) === '[49]',
  '边成本为折算后的秒数', JSON.stringify(G.edges.start));

function makeRun(baseDir, smokeSrc) {
  const head = smokeSrc.slice(0, smokeSrc.indexOf('(async () => {'));
  const fakeRequire = id => {
    if (id === 'fs') {
      const real = require('fs');
      return Object.assign({}, real, {
        readFileSync(p, enc) { return real.readFileSync(path.join(baseDir, p), enc); }
      });
    }
    return require(id);
  };
  const factory = new Function('require', 'module', '__dirname', head + '\nreturn run;');
  return factory(fakeRequire, module, baseDir);
}

function badEdge(id, to, cost) {
  if (/^e\d$/.test(to.id) || to.id === 'd_smoke_generic' || to.id === 'd_timeout') return null;
  // 突发零成本插叙：接回成本必须是某条真实指向 to 的边的成本
  if (/^e\d$/.test(id) && !/^e\d$/.test(to.id)) {
    const sources = Object.keys(G.jumps || {}).filter(p => (G.jumps[p] || []).indexOf(to.id) >= 0);
    const targets = [to.id].concat(sources);
    const inbound = Object.keys(G.edges).some(p => targets.some(t => {
      const b = G.edges[p] && G.edges[p][t];
      return b && b.indexOf(cost) >= 0;
    }));
    return inbound ? null : id + '→' + to.id + '(' + cost + 's) 突发接回成本不对';
  }
  const allowed = G.edges[id] && G.edges[id][to.id];
  if (allowed && allowed.indexOf(cost) >= 0) return null;
  const outs = G.edges[id] || {};
  if (Object.keys(outs).some(k => outs[k].indexOf(cost) >= 0)) return null; // redirect 沿用成本
  return id + '→' + to.id + '(' + cost + 's)';
}

async function checkRuns(baseDir, label, expectPass) {
  const run = makeRun(baseDir, SMOKE);
  let issues = [], checked = 0, verified = 0;
  for (let i = 0; i < 12; i++) {
    const r = await run('zh-CN', () => 0, { noShuffle: true });
    const m = /<!-- TFE2 [^>]*t=(\d+) sm=(\d+) r=(N|R|SR|SSR) path=([a-z0-9_:,\-]+) -->/.exec(decodeURIComponent(r.scoreFull));
    if (!m) { issues.push('第' + i + '局没有生成提交载荷'); continue; }
    checked++;
    const t = +m[1], sm = +m[2], grade = m[3];
    const steps = m[4].split(',').map(s => ({ id: s.slice(0, s.lastIndexOf(':')), cost: +s.slice(s.lastIndexOf(':') + 1) }));
    // 同一决策节点不得被问两遍（事件插叙 e0-e6 重复是允许的）
    const seen = new Set();
    for (const s of steps) {
      if (/^e\d$/.test(s.id)) continue;
      if (seen.has(s.id)) { issues.push('第' + i + '局重复提问 ' + s.id); break; }
      seen.add(s.id);
    }
    const sum = steps.slice(1).reduce((a, s) => a + s.cost, 0);
    if (sum !== t) issues.push('第' + i + '局用时 ' + t + ' ≠ 轨迹 ' + sum);
    if (t > G.timeCap) issues.push('第' + i + '局超过硬上限');
    const expect = !/verdict good/.test(r.verdict) ? 'N' : (t <= 60 && sm < 25 ? 'SSR' : t <= 75 && sm < 50 ? 'SR' : 'R');
    if (expect !== grade) issues.push('第' + i + '局评级应为 ' + expect + ' 实为 ' + grade);
    for (let j = 1; j < steps.length; j++) {
      const e = badEdge(steps[j - 1].id, steps[j], steps[j].cost);
      if (e) { issues.push('第' + i + '局非法边 ' + e); break; }
    }
    const led = /时间账本：([0-9 +]+) = (\d+) 秒/.exec(r.verdict);
    if (led) {
      verified++;
      const lsum = led[1].split('+').map(x => +x.trim()).reduce((a, b) => a + b, 0);
      if (lsum !== t || +led[2] !== t) issues.push('第' + i + '局账本 ' + lsum + '/' + led[2] + ' ≠ 用时 ' + t);
    }
  }
  ok(checked === 12, label + '：12 局均生成载荷', '实际 ' + checked);
  ok(verified >= 10, label + '：账本可读', '实际 ' + verified);
  const good = issues.length === 0;
  ok(good === expectPass, label + (expectPass ? '：用时/轨迹/账本/评级全自洽' : '：如预期判红'), issues.slice(0, 3).join('；'));
  return issues.length === 0;
}

(async () => {
  console.log('【实测：当前引擎】');
  const pass = await checkRuns(ROOT, '当前', true);
  ok(pass === true, '当前引擎通过');

  console.log('【故障注入：改回旧口径必须判红】');
  fs.mkdirSync(CACHE, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(CACHE, 'tfe-time-inject-'));
  try {
    fs.cpSync(path.join(ROOT, 'assets'), path.join(tmp, 'assets'), { recursive: true });
    const src = ENGINE.replace('lastCost = Math.min(stepCost, Math.max(0, left));', 'lastCost = c.cost;');
    if (src === ENGINE) throw new Error('注入点没找到，故障注入无效');
    fs.writeFileSync(path.join(tmp, 'assets', 'engine.js'), src);
    const injected = await checkRuns(tmp, '注入', false);
    ok(injected === false, '把轨迹改回原始成本后校验判红');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  console.log('【故障注入：事件还原旧 bug 必须判红】');
  const evtSrc = fs.readFileSync(path.join(ROOT, 'assets', 'engine.js'), 'utf8').replace(/\r\n/g, '\n');
  // 断言函数：把"事件不再还原状态"的静态检查套用到任意源码
  const noRestore = s => !/G\.e\d[\s\S]{0,400}?RUN\.hammer = "ok"/.test(s)
                      && !/G\.e\d[\s\S]{0,400}?RUN\.window = true/.test(s)
                      && !/G\.e\d[\s\S]{0,400}?RUN\.helper = true/.test(s);
  ok(noRestore(evtSrc), '当前引擎：无事件还原逻辑');
  const evtBroken = evtSrc.replace(
    'RUN.carried = false; RUN.flags.tool = null; RUN.region = "car";',
    'RUN.hammer = "ok"; RUN.carried = true; RUN.region = "car";');
  ok(evtBroken !== evtSrc, '故障注入点命中（写入锤子还原）');
  ok(noRestore(evtBroken) === false, '注入事件还原后静态断言判红');

  console.log(fails ? '\nFAIL ' + fails + ' 项' : '\nVERIFY-TIME OK');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('RUNTIME ERROR:', e); process.exit(1); });
