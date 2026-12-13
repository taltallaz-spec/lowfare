# Daily job: fetch fresh deals from Apify and rewrite data/deals.json.
# Needs the APIFY_TOKEN user environment variable (set once, see README). Logs to data/run.log.
$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)
if (-not $env:APIFY_TOKEN) { $env:APIFY_TOKEN = [Environment]::GetEnvironmentVariable("APIFY_TOKEN", "User") }
$stamp = Get-Date -Format "yyyy-MM-dd HH:mm"
try {
    $out = python scripts/build_deals.py --run 2>&1 | Out-String
    Add-Content data/run.log "$stamp OK  $($out.Trim())"
} catch {
    Add-Content data/run.log "$stamp FAIL $($_.Exception.Message)"
    exit 1
}
