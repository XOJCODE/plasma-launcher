# Builds the static site and publishes dist/ to the gh-pages branch of XOJCODE/plasma-launcher.
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File scripts\deploy-gh-pages.ps1
$ErrorActionPreference = "Stop"
$site = Split-Path -Parent $PSScriptRoot
$repo = "XOJCODE/plasma-launcher"
Set-Location $site
npm run build
if ($LASTEXITCODE -ne 0) { throw "build failed" }
$tmp = Join-Path ([IO.Path]::GetTempPath()) ("plasma-launcher-pages-" + (Get-Random))
New-Item -ItemType Directory -Path $tmp | Out-Null
Copy-Item (Join-Path $site "dist\*") $tmp -Recurse -Force
Set-Location $tmp
git init -b gh-pages | Out-Null
git add -A
git -c user.name="Josh" -c user.email="xojcode@users.noreply.github.com" commit -m "Deploy Plasma Launcher site" | Out-Null
git remote add origin "https://github.com/$repo.git"
git push --force origin gh-pages
if ($LASTEXITCODE -ne 0) { throw "push failed" }
Set-Location $site
Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
Write-Output "Published: https://xojcode.github.io/plasma-launcher/"
