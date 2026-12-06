$ErrorActionPreference = "Stop"
Set-Location D:\games\tunnel-escape
git add -A
git -c user.name="dujeongil-galaxy" -c user.email="dujeongil-galaxy@users.noreply.github.com" commit -m "fix(ui,balance): 关键词两色统一(红/琥珀)；思考计时放宽+首次犹豫只罚时不判死；结算显示时间账本 | keyword tiers, forgiving think timer, time ledger" | Out-Null
$t = ("protocol=https`nhost=github.com`n`n" | git credential fill | Select-String '^password=' | ForEach-Object { $_.Line.Substring(9) })
if (-not $t) { throw "no token" }
$env:GIT_TERMINAL_PROMPT = "0"
git push "https://x-access-token:$t@github.com/dujeongil-galaxy/tunnel-fire-escape-sim.git" HEAD:main 2>&1 | Select-Object -Last 4
git log --oneline -1