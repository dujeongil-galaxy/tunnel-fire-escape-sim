$ErrorActionPreference = "Stop"
Set-Location D:\games\tunnel-escape
git add -A
git -c user.name="dujeongil-galaxy" -c user.email="dujeongil-galaxy@users.noreply.github.com" commit -m "fix(ui): 思考进度条并入 HUD 常显（带秒数），关键词扩展危险动作 | pin timer bar in HUD + risky-action keywords" | Out-Null
$t = ("protocol=https`nhost=github.com`n`n" | git credential fill | Select-String '^password=' | ForEach-Object { $_.Line.Substring(9) })
if (-not $t) { throw "no token" }
$env:GIT_TERMINAL_PROMPT = "0"
git push "https://x-access-token:$t@github.com/dujeongil-galaxy/tunnel-fire-escape-sim.git" HEAD:main 2>&1 | Select-Object -Last 4
git log --oneline -1