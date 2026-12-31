# BizFlow PostgreSQL restore script
# Usage: .\scripts\restore.ps1 -File .\scripts\backups\bizflow_20261231_120000.dump

param(
    [Parameter(Mandatory=$true)]
    [string]$File
)

$psqlBin = "C:\Program Files\PostgreSQL\17\bin"
$pgRestore = Join-Path $psqlBin "pg_restore.exe"

if (-not (Test-Path $pgRestore)) {
    Write-Host "pg_restore not found at $pgRestore" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $File)) {
    Write-Host "Backup file not found: $File" -ForegroundColor Red
    exit 1
}

if (-not $env:PGPASSWORD) {
    Write-Host "ERROR: PGPASSWORD env var not set." -ForegroundColor Red
    Write-Host "Run: `$env:PGPASSWORD = 'your_password'" -ForegroundColor Yellow
    exit 1
}

Write-Host "Restoring bizflow from $File ..." -ForegroundColor Cyan
& $pgRestore -U postgres -d bizflow --clean --if-exists $File

if ($LASTEXITCODE -eq 0) {
    Write-Host "Restore complete." -ForegroundColor Green
} else {
    Write-Host "Restore failed (exit code $LASTEXITCODE)" -ForegroundColor Red
}