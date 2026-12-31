# BizFlow PostgreSQL backup script
# Usage: .\scripts\backup.ps1

$psqlBin = "C:\Program Files\PostgreSQL\17\bin"
$pgDump = Join-Path $psqlBin "pg_dump.exe"

if (-not (Test-Path $pgDump)) {
    Write-Host "pg_dump not found at $pgDump" -ForegroundColor Red
    Write-Host "Update `$psqlBin in this script to your PostgreSQL bin path." -ForegroundColor Yellow
    exit 1
}

if (-not $env:PGPASSWORD) {
    Write-Host "ERROR: PGPASSWORD env var not set." -ForegroundColor Red
    Write-Host "Run: `$env:PGPASSWORD = 'your_password'" -ForegroundColor Yellow
    exit 1
}

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupDir = Join-Path $PSScriptRoot "backups"
New-Item -ItemType Directory -Force -Path $backupDir | Out-Null

$backupFile = Join-Path $backupDir "bizflow_$timestamp.dump"

Write-Host "Backing up bizflow to $backupFile ..." -ForegroundColor Cyan
& $pgDump -U postgres -d bizflow -Fc -f $backupFile

if ($LASTEXITCODE -eq 0) {
    $size = (Get-Item $backupFile).Length / 1KB
    Write-Host "Backup created: $backupFile ($([math]::Round($size, 1)) KB)" -ForegroundColor Green
} else {
    Write-Host "Backup failed (exit code $LASTEXITCODE)" -ForegroundColor Red
}