/* =====================================================================
   Tunnel Fire Escape Sim — config
   ===================================================================== */
window.CONFIG = {
  // GitHub 仓库（用于 Star 门槛与星标数展示）
  repo: "dujeongil-galaxy/tunnel-fire-escape-sim",

  // 全球达成率后端。留空 = 纯本地模式（只显示本地数据）。
  // 部署 server/worker.js 到 Cloudflare Workers 后，把地址填在这里，例如：
  // apiBase: "https://tfe-stats.your-name.workers.dev"
  apiBase: "",

  // 是否要求 Star 才能看全球排名（游戏内门槛）
  starGate: true
};