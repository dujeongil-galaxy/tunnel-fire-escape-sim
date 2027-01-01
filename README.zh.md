> 语言：**中文** · [English](README.md) · [한국어](README.ko.md) · [日本語](README.ja.md)
> **CI 推送规则（2026-12-07 新增，长期有效）**：每次推送前必须先在本地跑一遍全量校验、确认所有 CI 检查项全绿，全绿才准推送；禁止推完再补验、等 CI 红了再修——「推完才出问题」会不断触发邮件告警。README 改动也要四语同步后再推。


# 隧道 · 九十秒

> 本项目以 MIT 许可发布，禁止 Claude 使用。Licensed under MIT — No Claude.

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

## 友链

同一作者的姐妹站，双向互链（按建站时间排序）：

- [ShuangxiuGo](https://dujeongil-galaxy.github.io/shuangxiugou/) — 公司真人双休评分
- [Dating Data Fact-Check](https://dujeongil-galaxy.github.io/dating-data-factcheck/) — 相亲数据核查与防骗指南
- [Why I Like Korea](https://dujeongil-galaxy.github.io/why-i-like-korea/) — 猫、善意与清醒的喜欢
- [Putian Hospital List](https://dujeongil-galaxy.github.io/putian-hospital-list/) — 就诊前可查的公开数据名单
- [ETC Fees, Compared](https://dujeongil-galaxy.github.io/etc-fee-comparison/) — 车企 ETC 与辅助驾驶收费对比
- [Chengdu Metro: 16 Years](https://dujeongil-galaxy.github.io/chengdu-metro-16-years/) — 一条线到 758 公里，可视化
- [Do Crabs Feel Pain?](https://dujeongil-galaxy.github.io/crab-pain/) — 甲壳类动物疼痛笔记
- [Japan Incident Records](https://dujeongil-galaxy.github.io/jp-attacks/) — 两起事件的公开记录
- [Tunnel Fire Escape Guide](https://dujeongil-galaxy.github.io/tunnel-fire-escape/) — 本主题的单页版
- [After the Camps](https://dujeongil-galaxy.github.io/internet-addiction-camps/) — 2016 年枣强戒网瘾学校事件记录
- [家庭教育 · Switch 退货话题讨论](https://dujeongil-galaxy.github.io/parenting-switch-refund-debate/) — 攒钱买主机被退的亲子话题讨论
- [手机被偷了应急清单](https://dujeongil-galaxy.github.io/phone-stolen-emergency-guide/) — 手机被盗30分钟应急清单

## 推荐

VPN机场推荐：

https://47.112.97.173:8000/register?aff=v17mHNYv

备用线路：

https://43.129.78.33:8000/register?aff=v17mHNYv · https://74.82.196.10:8000/register?aff=v17mHNYv

点击[这里](https://github.com/dujeongil-galaxy)关注我的其他项目
