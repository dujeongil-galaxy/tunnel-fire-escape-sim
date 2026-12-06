$ErrorActionPreference = "Stop"
Set-Location D:\games\tunnel-escape
git add -A
git -c user.name="dujeongil-galaxy" -c user.email="dujeongil-galaxy@users.noreply.github.com" commit -m "fix(balance): 动作耗时统一 0.7 折算，90 秒硬线不变；HUD 显示已用/剩余预算 | rescale action costs, show time budget" | Out-Null
$t = ("protocol=https`nhost=github.com`n`n" | git credential fill | Select-String '^password=' | ForEach-Object { $_.Line.Substring(9) })
if (-not $t) { throw "no token" }
$env:GIT_TERMINAL_PROMPT = "0"
git push "https://x-access-token:$t@github.com/dujeongil-galaxy/tunnel-fire-escape-sim.git" HEAD:main 2>&1 | Select-Object -Last 4
git log --oneline -1