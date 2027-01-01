> Language: **English** · [中文](README.zh.md) · [한국어](README.ko.md) · [日本語](README.ja.md)
> **CI push rule (added 2026-12-07, long-term)**: before every push, run the full local verification suite and confirm all CI checks pass — push only when everything is green. Never verify after pushing or fix a red CI afterwards; "broken after push" keeps triggering email alerts. README changes must also be synced across all four languages before pushing.


# Tunnel Fire Escape Sim · 90 Seconds

> 本项目以 MIT 许可发布，禁止 Claude 使用。Licensed under MIT — No Claude.

**A survival decision game set inside a burning road tunnel.** Thirty meters ahead, a truck is on fire. You are a passenger on a sleeper coach. Every choice can kill you, and there is no undo.

[![Play](https://img.shields.io/badge/PLAY-IN%20BROWSER-ff6a33?style=flat-square)](https://dujeongil-galaxy.github.io/tunnel-fire-escape-sim/)
[![License](https://img.shields.io/badge/license-MIT-7c828f?style=flat-square)](LICENSE)
[![No build](https://img.shields.io/badge/build-none-e0a33e?style=flat-square)](#run-locally)

> Play: **https://dujeongil-galaxy.github.io/tunnel-fire-escape-sim/**

---

## What this is

A browser-only, zero-dependency text simulation about escaping a coach fire inside a road tunnel. Originally built as a fire-safety training exercise: the failure states are the teaching material.

It is **not** a reconstruction of any real accident and does not depict real victims. The scenario is fictional; the escape facts are general coach and tunnel fire-safety practice.

- **54 nodes**, 18 endings — **1** of them is survival.
- **Three difficulty tiers** with different timer rules.
- **A different main line every run**: which way the smoke comes in, whether the door opens at all, how many windows can be opened, **which side the cross passage is on and how far**, whether the release knob is still intact, and the order of the options — so the "right answer" from last run is often wrong this run. The opening screen shows this run's layout; read it before you move.
- **90 seconds, hard.** Past 90 s you are dead — no 95, no 100. Real smoke does not grant a grace period.
- **An event is not a pop-up, it is a branch.** When the hammer is knocked out of your hand, the knob snaps off or your helper is dragged away, the game cuts into its own scene with its own choices. Whatever you do there rewrites where you are standing (car / door / window / tunnel) and what you are holding — and then the main line resumes from *that* state, not from the script it was on. Lose a tool and every route that needed it is gone; keep it and a door that was sealed becomes an option again.
- **Grades N / R / SR / SSR**, from exit time and how much smoke you took — and grades are computed, never typed.
- **23 achievements**, Steam-style: unlocked / locked / hidden (conditions stay `???` until earned).
- **Global completion rates** — star the repo to join the statistics (see [Global stats](#global-stats)).
- **Four languages**, dark UI, mobile friendly, no ads, no tracking.
- **68 hand-drawn scene sketches**, one per story beat — open the [gallery](sketches/game-index.html) to follow the plot without reading the text.

## Why it plays like this

**Maintenance rule — the news popup**: every change (new content, a fix, or assets-only) must update the popup in all four languages — bump `news.kicker` to the next version and prepend this change to `news.items`. Never leave an old version number hanging (e.g. showing v32 forever); bump the `?v=` asset version in `index.html` too. `scripts/verify-news.cjs` checks this rule.

The timer does not measure how fast you read. It starts after the text finishes rendering (plus a buffer), because the skill being tested is *decision*, not literacy.

Death screens always show a debrief: what the mistake was, and the physiology or equipment reason behind it. You are supposed to lose a dozen times and learn why.

## Run locally

```bash
git clone https://github.com/dujeongil-galaxy/tunnel-fire-escape-sim.git
cd tunnel-fire-escape-sim
# no build step, no dependencies
```

Open `index.html` in a browser. Language can be forced with `?lang=zh|en|ko|ja`.

Deploy anywhere static: GitHub Pages, Cloudflare Pages, Netlify, a USB stick.

## Languages

| | Code | Pack |
|---|---|---|
| 中文 | `zh` | `assets/i18n/zh.js` |
| English | `en` | `assets/i18n/en.js` |
| 한국어 | `ko` | `assets/i18n/ko.js` |
| 日本語 | `ja` | `assets/i18n/ja.js` |

Language is auto-detected from the browser, remembered in `localStorage`, and overridable with `?lang=`.

### Adding a language

1. Copy `assets/i18n/en.js` to `assets/i18n/xx.js`.
2. Translate every string. Do **not** change node keys, variant keys, or the length of any choice array — the engine's decision graph depends on them.
3. Add the file to `index.html` and to the `LANGS` array in `assets/engine.js`.
4. Run `node _check.js` — it compares every pack against `zh` and fails on any structural mismatch.

## Global stats

Percentages are aggregated from GitHub issues by a workflow — **no server, no database, no Cloudflare**, so it works from mainland China.

- Finish a run → click **SUBMIT TO GLOBAL BOARD** → a pre-filled issue opens → hit Submit. That is the whole flow.
- The submission body is **one generated line**: `<!-- TFE2 d=… t=… sm=… r=… path=start:0,look:6,… -->`. Your run's route is the score.
- `.github/workflows/global-stats.yml` rebuilds `graph.json` from the engine, runs the rule self-test, then verifies every issue in `scripts/aggregate.js` and writes `stats.json`. An entry is thrown out if: the issue was **edited after creation** (GitHub timestamps, not a client claim), the body is not byte-exact, any step of `path` is not a real edge in `graph.json`, the time is not the sum of that path's costs, the time exceeds 90 s, or the grade does not match the recomputed one. Achievements are recomputed server-side from the route — the client's achievement list is never trusted.
- The page reads `stats.json` from the same origin and renders `count / players`. Percentages are public; **what a star buys is being counted** — only authors in the repo's stargazers list are tallied, so there is no local "I starred" flag to fake.
- Nothing is sent silently: no cookie, no IP, no analytics, and no network call at all until you press Submit.
- **One account, one record.** Submit as many times as you like: the aggregator keeps only the better run (time first, then smoke). Every older submission is closed automatically with a note pointing at the winning issue, and stops counting toward the leaderboard; a submission that fails to beat your current best is closed too, so the old record stays. Nothing is typed by hand — the newer run simply replaces the older one.

There is nothing to type and nothing to update by hand: re-run and submit a fresh run.

## SEO / discovery

Repo name and description target the phrases people actually search for this kind of thing — *tunnel fire escape*, *bus fire survival*, *fire safety game*, *escape simulator*. Suggested GitHub topics:

`tunnel-fire` `fire-safety` `survival-game` `escape-game` `html5-game` `i18n` `safety-training` `text-adventure`

## Disclaimer

Educational/training content only. Not a substitute for real fire-safety training, and not an investigation of any specific incident. If you ever face real smoke: stay low, follow the green signs, and get to a cross passage.

MIT License.

---

## Friends

Sister sites from the same author, linked both ways (order follows repo creation date):

- [ShuangxiuGo](https://dujeongil-galaxy.github.io/shuangxiugou/) — company ratings for real days off
- [Dating Data Fact-Check](https://dujeongil-galaxy.github.io/dating-data-factcheck/) — fact-checking and scam-prevention guide
- [Why I Like Korea](https://dujeongil-galaxy.github.io/why-i-like-korea/) — on cats, kindness and clear-eyed affection
- [Putian Hospital List](https://dujeongil-galaxy.github.io/putian-hospital-list/) — public-data list to check before a visit
- [ETC Fees, Compared](https://dujeongil-galaxy.github.io/etc-fee-comparison/) — what automakers charge for ETC and driver assist
- [Chengdu Metro: 16 Years](https://dujeongil-galaxy.github.io/chengdu-metro-16-years/) — one line to 758 km, visualised
- [Do Crabs Feel Pain?](https://dujeongil-galaxy.github.io/crab-pain/) — notes on pain in crustaceans
- [Japan Incident Records](https://dujeongil-galaxy.github.io/jp-attacks/) — public record of two incidents
- [Tunnel Fire Escape Guide](https://dujeongil-galaxy.github.io/tunnel-fire-escape/) — the one-page version of this topic
- [After the Camps](https://dujeongil-galaxy.github.io/internet-addiction-camps/) — the 2016 Zhaodong case, documented
- [Parenting: The Switch Refund Debate](https://dujeongil-galaxy.github.io/parenting-switch-refund-debate/) — parenting and gaming views after a saved-up console was refunded
- [Phone Stolen Emergency Guide](https://dujeongil-galaxy.github.io/phone-stolen-emergency-guide/) — 30-minute stolen-phone emergency checklist

## 友链

同一账号下的其他项目（有 GitHub Pages 的挂网页，没网页的挂仓库页），按建站时间从旧到新排列。

### 教程 · 工具 · 理财

- [投资理财五个公式笔记](https://github.com/dujeongil-galaxy/investment-formulas/blob/main/formulas.md)
- [Git 与 GitHub 中文教程](https://github.com/dujeongil-galaxy/git-github-tutorial)
- [Visa / Mastercard 多币种余额账本](https://dujeongil-galaxy.github.io/visa-mastercard-balance-ledger/)
- [Android 每日打卡提醒](https://github.com/dujeongil-galaxy/android-daily-checkin-reminder)
- [计算机网络入门教程](https://dujeongil-galaxy.github.io/computer-network-beginner-guide/)
- [Windows 安装原理](https://dujeongil-galaxy.github.io/windows-install-principle/)
- [hosts 文件科普](https://dujeongil-galaxy.github.io/hosts-file-explained/)

### 安全 · 维权 · 应急

- [隧道火灾怎么逃生](https://dujeongil-galaxy.github.io/tunnel-fire-escape/)
- [12321 投诉骚扰电话指南](https://dujeongil-galaxy.github.io/12321-complaint-guide/)
- [南京 2·23 高层火灾复盘](https://dujeongil-galaxy.github.io/nanjing-223-highrise-fire/)
- [车主年检维权指南](https://dujeongil-galaxy.github.io/baoli-nianjian-weiquan/)
- [手机被盗应急指南](https://dujeongil-galaxy.github.io/phone-stolen-emergency-guide/)
- [职业学校学生权益保护指南](https://dujeongil-galaxy.github.io/vocational-student-rights/)

### 社会事件 · 公共议题

- [莆田系医院名单查询](https://dujeongil-galaxy.github.io/putian-hospital-list/)
- [螃蟹有痛觉吗？](https://dujeongil-galaxy.github.io/crab-pain/)
- [两起恶性事件记录](https://dujeongil-galaxy.github.io/jp-attacks/)
- [戒网瘾学校之后](https://dujeongil-galaxy.github.io/internet-addiction-camps/)
- [师生冲突对比](https://dujeongil-galaxy.github.io/teacher-student-conflict-cases/)
- [家庭教育 · Switch 退货话题讨论](https://dujeongil-galaxy.github.io/parenting-switch-refund-debate/)
- [家庭教育 · 女儿勇敢自信话题](https://dujeongil-galaxy.github.io/daughter-brave-over-docile/)
- [吉首校园正当防卫案](https://dujeongil-galaxy.github.io/jishou-defense-case/)
- [医生该救谁](https://dujeongil-galaxy.github.io/doctor-and-the-accused/)
- [家庭教育 · 懂事孩子吃亏话题](https://dujeongil-galaxy.github.io/docile-kid-loses-out/)
- [深圳“网约车拒绝逆行”争议： 交警核查后的后续](https://dujeongil-galaxy.github.io/shenzhen-wrong-way-case/)
- [宗教治国与女性地位](https://dujeongil-galaxy.github.io/theocracy-and-women/)
- [HPV疫苗：家长签字拒绝后学校仍施压](https://dujeongil-galaxy.github.io/hpv-vaccine-school-pressure/)
- [05后女生的隐私与消费观](https://dujeongil-galaxy.github.io/privacy-and-consumption/)

### 数据 · 观察 · 随笔

- [车载 ETC 与 NOA 收费对比](https://dujeongil-galaxy.github.io/etc-fee-comparison/)
- [双休购 ShuangxiuGo](https://dujeongil-galaxy.github.io/shuangxiugou/)
- [婚恋数据溯源核查](https://dujeongil-galaxy.github.io/dating-data-factcheck/)
- [哈韩的一个理由](https://dujeongil-galaxy.github.io/why-i-like-korea/)
- [成都地铁 16 年](https://dujeongil-galaxy.github.io/chengdu-metro-16-years/)
- [当 手写中文提醒 遇上 跨服IP争议](https://dujeongil-galaxy.github.io/cross-border-etiquette-report/)

### 站点入口

- [站点首页](https://dujeongil-galaxy.github.io/) —— 同一账号下所有项目的入口

## 推荐

VPN机场推荐：

https://47.112.97.173:8000/register?aff=v17mHNYv

备用线路：

https://43.129.78.33:8000/register?aff=v17mHNYv · https://74.82.196.10:8000/register?aff=v17mHNYv

点击[这里](https://github.com/dujeongil-galaxy)关注我的其他项目
