# Tunnel Fire Escape Sim · 90 Seconds

**A survival decision game set inside a burning road tunnel.** Thirty meters ahead, a truck is on fire. You are a passenger on a sleeper coach. Every choice can kill you, and there is no undo.

[![Play](https://img.shields.io/badge/PLAY-IN%20BROWSER-ff6a33?style=flat-square)](https://dujeongil-galaxy.github.io/tunnel-fire-escape-sim/)
[![Languages](https://img.shields.io/badge/i18n-中文%20%7C%20EN%20%7C%20한국어%20%7C%20日本語-3fbf8f?style=flat-square)](#languages)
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

# 隧道 · 九十秒

**一个发生在隧道火灾里的生存决策游戏。** 三十米外，一辆货车正在烧。你是一辆长途卧铺大巴上的乘客。每一步都可能致命，而且没有后悔的余地。

**[👉 在线游玩](https://dujeongil-galaxy.github.io/tunnel-fire-escape-sim/)**

## 这是什么

纯浏览器、零依赖的文字模拟。最初是当作消防应急训练做的——**它的死亡结局才是教学内容**。

它不是任何真实事故的还原，也不指涉真实遇难者。场景虚构，逃生知识点取自通用的客运与隧道消防安全常识。

- **54 个节点、18 种结局**，只有 **1 种**能活着走出去。
- **三档难度**，计时规则不同。
- **每一局的主线都不一样**：烟从车头还是车尾灌进来、车门到底能不能开（能开 / 变形卡死 / 应急阀本来就被拧断）、有几扇可开启逃生窗、**绿门在左侧右侧还是身后、离你多远**、**应急阀旋钮有没有被人拧断**，连选项的排列顺序都是随机的。上一局的正确答案，这一局经常是死的。开局那排车况卡片就是本局布置，先读再动。
- **90 秒是硬死线**：走到 90 秒还没出去就是死了，没有 95 秒、100 秒这种缓冲。90 秒只累计行动代价（读字、点击不算）；「决策窗」是每一步单独的真实秒数，只拦站着不动。
- **突发不是弹窗，是岔路**：不是每局都撞上；一旦发生，画面带醒目的「突发」标识切进一段独立场景。锤子被撞掉、旋钮被拧断、逃生窗被压死、爆燃烧坏一扇窗、帮手被拽走——每个事件的后果都**不可逆**：工具丢了就是丢了，靠它的路线彻底断掉，不会再随机「摸回来」。处理完直接接回你原本要去的节点，由改写后的状态重新决定分支，**不会把已经答过的选择题再摆一遍卡你的时间**。突发事件本身不占 90 秒额度。
- **钢化玻璃看得清**：开局布置卡直接写明这扇窗是「有红色把手 · 可开启逃生窗」还是「全是钢化玻璃 · 只能砸四角」，不用进去了才靠猜。
- **评级 N / R / SR / SSR**，只看出来的用时和吸进去的烟——评级是算出来的，不是你填的。
- **23 个成就**，Steam 式：已解锁 / 未解锁 / 隐藏（未达成只显示 `???`）。
- **全球达成率**：Star 仓库后参与统计。
- **四国语言**，深色界面，手机可用，无广告、无追踪。
- **68 张手绘场景图**：每一幕一张，打开[画廊页](sketches/game-index.html)不用读文字也能跟上剧情。

## 为什么这样设计

**维护规则 · 更新弹窗**：任何改动（新内容、修复、纯资源）都必须同步更新四语更新弹窗——把 `news.kicker` 版本号往前递增，并把本次变更写进 `news.items` 第一条。禁止长期挂着旧版本号（例如一直显示 v32）；`index.html` 的资源版本号 `?v=` 也要同步递增。`scripts/verify-news.cjs` 会校验这条规则。

计时器不测你的阅读速度。它在文字呈现完之后才开始（还留了缓冲），因为这里要考的是**判断**，不是识字。

决策窗超时只涨烟、缩短下一次窗口；第二次才判「愣住」。突发和犹豫都不会偷偷改掉 90 秒额度，结算账本与提交轨迹逐项相符。

死亡结算一定会给复盘：这一步错在哪，背后的生理学或装备原理是什么。这个游戏本来就该让你死十几次，然后明白为什么。

## 本地运行

```bash
git clone https://github.com/dujeongil-galaxy/tunnel-fire-escape-sim.git
cd tunnel-fire-escape-sim
```

双击 `index.html` 即可，无构建、无依赖。可用 `?lang=zh|en|ko|ja` 强制语言。

## 全球统计

达成率由 GitHub Actions 从 issue 汇总，**不需要服务器、不需要数据库、也不用 Cloudflare**，大陆可直连。

- 一局结束后点「提交成绩到全球榜」→ 打开一条预填好的 issue → 点 Submit，就完成了。
- 提交正文是**一行由本局生成的载荷**：`<!-- TFE2 d=… t=… sm=… r=… path=start:0,look:6,… -->`。你的路线就是成绩。
- `.github/workflows/global-stats.yml` 会先从引擎重建 `graph.json`、跑一遍规则自测，再由 `scripts/aggregate.js` 逐条核验后生成 `stats.json`。以下任一情况整条作废：issue 创建后**被编辑过**（用 GitHub 时间戳，不是客户端自称）、正文与模板不是逐字相同、`path` 里有 `graph.json` 里不存在的边、用时 ≠ 该路径成本之和、用时超过 90 秒、评级与反算结果不符。成就也由服务端从路线重算，**不采信客户端传来的成就列表**。
- 页面同源读取 `stats.json`，在成就墙上显示 `达成人数 / 玩家数`。百分比对所有人可见，**Star 决定的是「你能不能进榜」**：只有作者在本仓库 stargazers 名单里的提交才计入，本地没有任何「我已 Star」的假标记可绕。
- 全程不偷传数据：不写 Cookie、不存 IP、不接统计服务，你不点提交，就没有任何网络请求。
- **一个账号只算一条记录。** 想提交多少次都行：汇总时只保留更好的那一局（先比用时，再比烟气）。旧提交会被自动关闭并留言指向新的那条，不再计入排行榜；如果新提交没刷新纪录，它自己会被关闭，原来的最佳成绩保持不变。全程不需要手输任何东西。

没有可以手输的地方，也不需要手动更新成绩：重新跑一局，提交新的一局。

## 免责

仅用于安全教育与训练，不能替代真实的消防培训，也不是对任何具体事故的调查结论。真遇到浓烟：压低身体，认绿色标识，朝横断通道走。

MIT 协议。

---

# 터널 · 90초

**불타는 도로 터널을 배경으로 한 생존 판단 게임.** 30미터 앞에서 화물차가 타고 있습니다. 당신은 장거리 침대버스의 승객입니다. 모든 선택이 당신을 죽일 수 있고, 되돌릴 수 없습니다.

**[👉 브라우저에서 플레이](https://dujeongil-galaxy.github.io/tunnel-fire-escape-sim/)**

## 무엇인가

브라우저에서만 돌아가는, 의존성 없는 텍스트 시뮬레이션입니다. 소방 안전 훈련용으로 만들어진 것이며, **실패 엔딩이 곧 교재**입니다.

실제 사고의 재현이 아니고 실존 인물을 지칭하지 않습니다. 시나리오는 허구이며, 탈출 지식은 일반적인 여객·터널 소방 안전 상식을 따릅니다.

- **53개 노드, 16개 엔딩** — 그중 살아 나오는 것은 **1개**.
- **3단계 난이도**, 타이머 규칙이 다릅니다.
- **매 판 주 경로가 다릅니다**: 연기가 차 앞/뒤 어디로 들어오는지, 문이 열리는지(열림 / 변형되어 끼임 / 밸브 파손), 열리는 창이 몇 개인지, **초록 문이 왼쪽·오른쪽·뒤쪽 중 어디이며 몇 미터인지**, 비상 밸브 손잡이가 아직 멀쩡한지, 선택지 순서까지 매번 달라집니다. 지난 판의 정답이 이번 판에서는 죽는 선택이 됩니다. 시작 화면의 카드가 이번 판의 배치입니다.
- **90초는 절대선**: 90초를 넘기면 죽습니다. 95초, 100초 같은 유예는 없습니다. 진짜 연기는 "거의 다 왔다"고 5초를 더 주지 않습니다.
- **돌발 상황은 팝업이 아니라 갈림길입니다**: 망치가 튕겨 나가거나 손잡이가 부러지거나 도와주던 사람이 끌려가는 순간, 화면이 별도의 장면으로 전환되고 그 자리에서 선택해야 합니다. 거기서 고른 것은 당신이 서 있는 위치(차 안 / 문 / 창 / 터널)와 손에 든 것을 바꾸고, 주 경로는 **바뀐 상태에서** 다시 뻗어 나갑니다. 원래 각본으로 돌아가지 않습니다. 도구를 잃으면 그 도구에 기댄 경로가 끊기고, 되찾으면 막혀 있던 문이 다시 선택지가 됩니다.
- **등급 N / R / SR / SSR** — 나온 시간과 들이마신 연기로만 계산되며, 입력하는 값이 아닙니다.
- **업적 23개**, Steam 방식: 해금 / 미해금 / 숨김(미달성 시 `???`).
- **글로벌 달성률**: 저장소에 Star하면 통계에 참여합니다.
- **4개 언어**, 다크 UI, 모바일 지원, 광고·추적 없음.
- **손그림 장면 68장**: 각 장면마다 한 장씩, [갤러리](sketches/game-index.html)에서 글 없이도 줄거리를 따라갈 수 있습니다.

## 왜 이렇게 설계했나

**유지 규칙 — 업데이트 팝업**: 모든 변경(새 기능, 수정, 리소스 추가 포함)은 네 언어의 업데이트 팝업을 함께 갱신해야 합니다. `news.kicker` 버전을 다음으로 올리고 이번 변경을 `news.items` 맨 앞에 넣으세요. 오래된 버전 번호를 계속 표시하지 마세요(예: v32에 그대로 두기). `index.html`의 리소스 버전 `?v=`도 함께 올려야 합니다. `scripts/verify-news.cjs`가 이 규칙을 검사합니다.

타이머는 읽기 속도를 재지 않습니다. 글자가 다 나타난 뒤에 시작합니다. 여기서 시험하는 것은 **판단**이지 문해력이 아니기 때문입니다.

사망 화면에는 항상 복기가 붙습니다. 무엇이 잘못이었고, 그 뒤에 어떤 생리학·장비 원리가 있는지.

## 로컬 실행

```bash
git clone https://github.com/dujeongil-galaxy/tunnel-fire-escape-sim.git
cd tunnel-fire-escape-sim
```

`index.html`을 열면 끝. 빌드도 의존성도 없습니다. `?lang=zh|en|ko|ja`로 언어를 강제할 수 있습니다.

## 글로벌 통계

달성률은 GitHub Actions가 issue에서 집계합니다. **서버도, 데이터베이스도, Cloudflare도 필요 없습니다.** 중국 본토에서 바로 접속됩니다.

- 한 판을 마친 뒤 「세계 순위에 기록 제출」을 누르면 미리 채워진 issue가 열리고, Submit만 누르면 끝입니다.
- 제출 본문은 **이번 판이 생성한 한 줄**입니다: `<!-- TFE2 d=… t=… sm=… r=… path=start:0,look:6,… -->`. 경로가 곧 기록입니다.
- `.github/workflows/global-stats.yml`이 엔진에서 `graph.json`을 다시 만들고 규칙 자체 테스트를 돌린 뒤, `scripts/aggregate.js`가 issue를 검증해 `stats.json`을 만듭니다. 다음 경우는 전부 폐기됩니다: issue가 **작성 후 수정됨**(GitHub 타임스탬프 기준), 본문이 템플릿과 한 글자라도 다름, `path`에 `graph.json`에 없는 간선이 있음, 시간이 경로 비용 합과 다름, 90초 초과, 등급이 재계산 결과와 다름. 업적도 서버가 경로에서 다시 계산하며 클라이언트가 보낸 업적 목록은 신뢰하지 않습니다.
- 페이지는 같은 출처의 `stats.json`을 읽어 업적 벽에 `달성 인원 / 플레이어 수`를 표시합니다. 비율은 누구나 볼 수 있고, **Star가 결정하는 것은 "집계 대상인지"** 입니다. 작성자가 stargazers 목록에 있는 issue만 집계되므로 로컬에서 "Star했다"고 위조할 여지가 없습니다.
- 몰래 보내는 데이터는 없습니다. 쿠키도, IP도, 분석 도구도 없으며 Submit을 누르기 전에는 네트워크 요청 자체가 없습니다.

직접 입력할 곳도, 손으로 갱신할 기록도 없습니다. 다시 플레이하고 새 판을 제출하세요.

## 면책

교육·훈련용입니다. 실제 소방 훈련을 대체하지 않으며 특정 사고의 조사 결과가 아닙니다. 실제 연기를 만나면 몸을 낮추고, 초록 표지를 따라 횡단 통로로 가십시오.

MIT 라이선스.

---

# トンネル · 90秒

**燃えている道路トンネルを舞台にした生存判断ゲーム。** 30メートル先でトラックが燃えています。あなたは長距離夜行バスの乗客です。どの選択もあなたを殺しうるし、やり直しは効きません。

**[👉 ブラウザで遊ぶ](https://dujeongil-galaxy.github.io/tunnel-fire-escape-sim/)**

## これは何か

ブラウザだけで動く、依存ゼロのテキストシミュレーション。もともと消防安全訓練として作られたもので、**失敗エンディングこそが教材**です。

実在の事故の再現ではなく、実在の犠牲者を扱いません。シナリオは架空で、脱出の知識は一般的な旅客・トンネル消防の安全常識にもとづきます。

- **53のノード、16のエンディング** — 生きて出られるのは **1つ** だけ。
- **3段階の難易度**、タイマーの規則が異なります。
- **毎回メインラインが変わります**：煙が車の前寄り／後ろ寄りのどちらから入るか、ドアが開くか（開く／歪んで噛む／バルブ破損）、開く窓が何枚か、**緑のドアが左・右・後方のどこで何メートル先か**、非常バルブのノブが折られていないか、選択肢の並び順まで毎回ランダムです。前回の正解が今回は死に直結します。開始画面のカードが今回の配置です。
- **90秒は絶対の線**：90秒を超えたら死です。95秒も100秒もありません。本物の煙は「もうすぐ着く」からといって5秒をくれません。
- **突発イベントはポップアップではなく分岐です**：ハンマーが弾き飛ばされ、ノブが折れ、助けてくれた人が引き離された瞬間、画面は独立した場面に切り替わり、その場で選ばされます。そこで選んだことは、あなたが立っている場所（車内／ドア／窓／トンネル）と手にしているものを書き換え、メインラインは**その新しい状態から**伸び直します。元の脚本には戻りません。道具を失えばそれに頼った経路は切れ、取り戻せば塞がれていたドアがまた選択肢になります。
- **評価は N / R / SR / SSR** — 出た時間と吸った煙だけで決まり、入力する値ではありません。
- **実績23個**、Steam方式：解除済み／未解除／隠し（未達成は `???`）。
- **世界の達成率**：リポジトリにStarすると統計に参加できます。
- **4言語**、ダークUI、モバイル対応、広告・トラッキングなし。
- **手描きの場面図68枚**：各場面に1枚ずつ、[ギャラリー](sketches/game-index.html)を開けば文字を読まなくても筋が追えます。

## 設計意図

**保守ルール — 更新ポップアップ**: すべての変更（新機能・修正・リソース追加を含む）では4言語の更新ポップアップを同時に更新してください。`news.kicker` のバージョンを次に進め、今回の変更を `news.items` の先頭に入れます。古いバージョン番号を表示し続けてはいけません（例: v32のまま）。`index.html` のリソースバージョン `?v=` も同時に上げます。`scripts/verify-news.cjs` がこのルールを検査します。

タイマーは読む速さを測りません。文字が出きったあとに始まります。ここで試すのは **判断** であって読解力ではないからです。

死亡画面には必ず振り返りが付きます。何が誤りで、その背後にどんな生理学・装備の原理があるのか。

## ローカルで動かす

```bash
git clone https://github.com/dujeongil-galaxy/tunnel-fire-escape-sim.git
cd tunnel-fire-escape-sim
```

`index.html` を開くだけ。ビルドも依存もありません。`?lang=zh|en|ko|ja` で言語を固定できます。

## 世界統計

達成率は GitHub Actions が issue から集計します。**サーバーもデータベースも Cloudflare も不要**で、中国本土からもそのまま繋がります。

- 1プレイ終了後に「世界ランキングに記録を提出」を押すと、入力済みの issue が開きます。Submit を押せば完了です。
- 提出本文は**このプレイが生成した一行**です：`<!-- TFE2 d=… t=… sm=… r=… path=start:0,look:6,… -->`。経路がそのまま記録です。
- `.github/workflows/global-stats.yml` がエンジンから `graph.json` を作り直し、ルールの自己テストを走らせ、`scripts/aggregate.js` が issue を検証して `stats.json` を書き出します。次の場合は破棄されます：issue が**作成後に編集された**（GitHub のタイムスタンプ基準）、本文がテンプレートと一字でも違う、`path` に `graph.json` にない辺がある、時間が経路コストの合計と違う、90秒を超える、評価が再計算と一致しない。実績もサーバーが経路から計算し直し、クライアントが送った実績リストは信じません。
- ページは同一オリジンの `stats.json` を読み、実績ウォールに `達成人数 / プレイヤー数` を表示します。割合は誰でも見られます。**Star が決めるのは「集計される側かどうか」** です。作成者が stargazers 一覧にいる issue だけを集計するため、ローカルで「Starした」と偽装する余地はありません。
- 無断送信はありません。Cookie も IP も解析ツールも使わず、Submit を押すまでネットワーク通信は一切発生しません。

手入力する欄も、手で更新する記録もありません。もう一度プレイして、新しい一走を提出してください。

## 免責

教育・訓練用です。実際の消防訓練の代替ではなく、特定事故の調査結果でもありません。実際の煙に遭ったら、姿勢を低くし、緑の標識に従って横断連絡坑へ。

MITライセンス。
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

