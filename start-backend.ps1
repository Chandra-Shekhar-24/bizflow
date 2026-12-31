# BizFlow backend startup script
# Usage: .\start-backend.ps1

$root = $PSScriptRoot
$envFile = Join-Path $root ".env"

if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        if ($_ -match '^\s*([^#][^=]+)=(.*)$') {
            $name = $matches[1].Trim()
            $value = $matches[2].Trim()
            [System.Environment]::SetEnvironmentVariable($name, $value, "Process")
        }
    }
}

if (-not $env:DB_PASSWORD) {
    Write-Host "ERROR: DB_PASSWORD not set. Check your .env file." -ForegroundColor Red
    exit 1
}

if (-not $env:JWT_SECRET) {
    Write-Host "ERROR: JWT_SECRET not set. Check your .env file." -ForegroundColor Red
    exit 1
}

$backendDir = Join-Path $root "backend"
Set-Location $backendDir

$mvn = "E:\tools\maven\apache-maven-3.9.16\bin\mvn.cmd"
if (-not (Test-Path $mvn)) { $mvn = "mvn" }

Write-Host "Starting BizFlow backend from $backendDir ..." -ForegroundColor Cyan
& $mvn spring-boot:run