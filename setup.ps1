# BUNA COFFEE one-step setup for Windows.
# Run from the buna-coffee folder:
#   powershell -ExecutionPolicy Bypass -File .\setup.ps1

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot

function Step($m) { Write-Host "`n==> $m" -ForegroundColor Cyan }
function Fail($m) { Write-Host "`nERROR: $m" -ForegroundColor Red; Read-Host "Press Enter to close"; exit 1 }
function Check($m) { if ($LASTEXITCODE -ne 0) { Fail $m } }

Step "Checking tools"
foreach ($c in 'node', 'npm', 'docker') {
  if (-not (Get-Command $c -ErrorAction SilentlyContinue)) { Fail "$c is not installed. Install it, then run this again." }
}
docker info *> $null
if ($LASTEXITCODE -ne 0) { Fail "Docker Desktop is not running. Start it, wait until it has finished loading, then run this again." }

Step "Starting PostgreSQL"
$names = docker ps -a --format "{{.Names}}"
if ($names -contains 'buna-db') {
  docker start buna-db | Out-Null
} else {
  docker run --name buna-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=buna_coffee -p 5432:5432 -d postgres:16 | Out-Null
}
Check "Could not start PostgreSQL. Is port 5432 already in use by another program?"
Start-Sleep -Seconds 5

$envFile = Join-Path $root 'server\.env'
if (Test-Path $envFile) {
  Step "Using existing server\.env"
} else {
  Step "Creating server\.env"
  $email = Read-Host "Admin email"
  $secure = Read-Host "Admin password (12+ characters)" -AsSecureString
  $pass = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
  if ($pass.Length -lt 12) { Fail "The password must be at least 12 characters." }

  $bytes = New-Object byte[] 48
  [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  $secret = -join ($bytes | ForEach-Object { $_.ToString('x2') })

  $values = @{
    DATABASE_URL        = 'postgresql://postgres:postgres@localhost:5432/buna_coffee?schema=public'
    JWT_SECRET          = $secret
    SEED_ADMIN_EMAIL    = $email
    SEED_ADMIN_PASSWORD = $pass
  }
  $lines = Get-Content (Join-Path $root '.env.example') | ForEach-Object {
    $key = ($_ -split '=', 2)[0]
    if ($values.ContainsKey($key)) { "$key=$($values[$key])" } else { $_ }
  }
  [IO.File]::WriteAllLines($envFile, $lines)
}

Set-Location (Join-Path $root 'server')

Step "Installing server packages"
npm install --no-audit --no-fund
Check "npm install failed in the server folder."

Step "Checking the database schema"
npx prisma validate
Check "The database schema has an error. Copy the message above and send it to the developer."

Step "Creating database tables"
npx prisma migrate dev --name init
Check "Creating the tables failed. Check that Docker is running and that DATABASE_URL in server\.env is correct."

Step "Adding starter data"
npm run db:seed
Check "Adding starter data failed."

Step "Running server tests"
npm test
Check "Server tests failed. Copy the failing test names above and send them to the developer."

Set-Location (Join-Path $root 'client')

Step "Installing client packages"
npm install --no-audit --no-fund
Check "npm install failed in the client folder."

Step "Starting the website and the API"
Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$root\server'; npm run dev"
Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$root\client'; npm run dev"
Start-Sleep -Seconds 8
Start-Process 'http://localhost:5173'

Write-Host "`nAll set." -ForegroundColor Green
Write-Host "Website: http://localhost:5173"
Write-Host "Admin:   http://localhost:5173/admin/login  (email and password you entered)"
Write-Host "To stop: close the two new PowerShell windows."
Read-Host "Press Enter to close this window"
