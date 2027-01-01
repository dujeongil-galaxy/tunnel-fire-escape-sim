> 言語: **日本語** · [中文](README.zh.md) · [English](README.md) · [한국어](README.ko.md)
> **CI プッシュルール（2026-12-07 追加・長期有効）**：プッシュする前に必ずローカルで全検証を実行し、CI チェックがすべて緑であることを確認してからプッシュしてください。プッシュ後の追加検証や CI が赤くなってからの修正は禁止です。「プッシュ後に問題が出る」とメール通知が繰り返し届きます。README の変更も4言語すべて同期してからプッシュしてください。


# トンネル · 90秒

> 本项目以 MIT 许可发布，禁止 Claude 使用。Licensed under MIT — No Claude.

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

## リンク

同じ作者の姉妹サイト、相互リンク（リポジトリ作成順）:

- [ShuangxiuGo](https://dujeongil-galaxy.github.io/shuangxiugou/) — 本当の休日を評価する企業評価
- [Dating Data Fact-Check](https://dujeongil-galaxy.github.io/dating-data-factcheck/) — 出会いデータの事実確認と詐欺防止ガイド
- [Why I Like Korea](https://dujeongil-galaxy.github.io/why-i-like-korea/) — 猫、優しさ、そして冷静な愛着
- [Putian Hospital List](https://dujeongil-galaxy.github.io/putian-hospital-list/) — 受診前に調べられる公開データ一覧
- [ETC Fees, Compared](https://dujeongil-galaxy.github.io/etc-fee-comparison/) — 自動車メーカーのETC・運転支援料金比較
- [Chengdu Metro: 16 Years](https://dujeongil-galaxy.github.io/chengdu-metro-16-years/) — 一路線が758kmへ、可視化
- [Do Crabs Feel Pain?](https://dujeongil-galaxy.github.io/crab-pain/) — 甲殻類の痛みに関するノート
- [Japan Incident Records](https://dujeongil-galaxy.github.io/jp-attacks/) — 二つの事件の公開記録
- [Tunnel Fire Escape Guide](https://dujeongil-galaxy.github.io/tunnel-fire-escape/) — この話題の1ページ版
- [After the Camps](https://dujeongil-galaxy.github.io/internet-addiction-camps/) — 2016年棗強事件の記録
- [子育て · Switch 返金をめぐる議論](https://dujeongil-galaxy.github.io/parenting-switch-refund-debate/) — 貯めた本体を返品された親子の話題
- [Phone Stolen Emergency Guide](https://dujeongil-galaxy.github.io/phone-stolen-emergency-guide/) — 30-minute stolen-phone emergency checklist

## 推荐

VPN机场推荐：

https://47.112.97.173:8000/register?aff=v17mHNYv

备用线路：

https://43.129.78.33:8000/register?aff=v17mHNYv · https://74.82.196.10:8000/register?aff=v17mHNYv

点击[这里](https://github.com/dujeongil-galaxy)关注我的其他项目
