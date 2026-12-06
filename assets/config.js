window.CONFIG = {
  // GitHub 仓库（Star 门槛、星标数、成绩提交都用它）
  repo: "dujeongil-galaxy/tunnel-fire-escape-sim",

  // 全球达成率数据源：仓库根目录的 stats.json，由 GitHub Actions 从 issue 汇总生成。
  // 同源相对路径，大陆可直连，不需要任何服务器或数据库。
  statsUrl: "stats.json",

  // 是否要求 Star 才能看全球百分比
  starGate: true
};