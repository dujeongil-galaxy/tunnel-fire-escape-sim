$ErrorActionPreference = "Stop"
Set-Location D:\games\tunnel-escape
git add -A
git -c user.name="dujeongil-galaxy" -c user.email="dujeongil-galaxy@users.noreply.github.com" commit -m "feat(ui): 正文关键词红色加粗（四语）+ 明确钢化玻璃只能砸角 | keyword highlighting" | Out-Null
$t = ("protocol=https`nhost=github.com`n`n" | git credential fill | Select-String '^password=' | ForEach-Object { $_.Line.Substring(9) })
if (-not $t) { throw "no token" }
$env:GIT_TERMINAL_PROMPT = "0"
git push "https://x-access-token:$t@github.com/dujeongil-galaxy/tunnel-fire-escape-sim.git" HEAD:main 2>&1 | Select-Object -Last 6
git log --oneline -1