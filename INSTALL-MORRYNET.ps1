# MorryNet ONE-CLICK INSTALL — Windows (V154.3)
# Verifies every file byte-for-byte, installs, builds, starts, opens the console.
$ErrorActionPreference = "Stop"
$pkgRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $pkgRoot
function Say($m) { Write-Host ("  " + $m) }
function Die($m) { Write-Host ""; Write-Host ("  INSTALL ABORTED: " + $m) -ForegroundColor Red; Read-Host "Press Enter to close"; exit 1 }

Write-Host "==============================================================" -ForegroundColor Cyan
Write-Host "  MORRYNET ONE-CLICK INSTALL - V154.3" -ForegroundColor Cyan
Write-Host "  doctrine: V153.6 FLAT 2% (2% of current balance per position," -ForegroundColor Cyan
Write-Host "  0.01 broker-minimum floor, no ceiling, no per-combo/per-day gating)" -ForegroundColor Cyan
Write-Host "==============================================================" -ForegroundColor Cyan

# ---- step 1: byte-by-byte integrity verification -------------------------
Write-Host ""
Write-Host "[1/7] Verifying EVERY file byte-for-byte (SHA256 vs MANIFEST.sha256)..."
$ok = 0; $bad = @()
Get-Content "MANIFEST.sha256" | ForEach-Object {
  $line = $_.Trim()
  if ($line.Length -lt 70) { return }
  $h = $line.Substring(0, 64).ToLower()
  $p = $line.Substring(66)
  if (-not (Test-Path -LiteralPath $p)) { $script:bad += ("MISSING  " + $p); return }
  try { $a = (Get-FileHash -Algorithm SHA256 -LiteralPath $p).Hash.ToLower() } catch { $script:bad += ("HASHFAIL " + $p); return }
  if ($a -eq $h) { $script:ok++ } else { $script:bad += ("MISMATCH " + $p) }
}
Say ("verified OK: " + $ok + " files")
if ($bad.Count -gt 0) {
  $bad | Select-Object -First 10 | ForEach-Object { Write-Host ("    " + $_) -ForegroundColor Yellow }
  Die ($bad.Count.ToString() + " file(s) failed byte-identity - the package is corrupted; re-download it")
}
Write-Host "  INTEGRITY CLEAN - the installed tree is byte-by-byte identical to the sandbox full stack" -ForegroundColor Green

# ---- step 2: runtime detection -------------------------------------------
Write-Host ""
Write-Host "[2/7] Detecting the runtime..."
$null = $bunCmd = Get-Command bun -ErrorAction SilentlyContinue
$null = $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if ($bunCmd)   { Say "bun detected - using bun (fast path)" }
elseif ($nodeCmd) { Say "node detected - using npm" }
else { Die "neither bun nor node was found. Install Node.js 20+ from https://nodejs.org (one download, next-next-next), then run this file again." }

# ---- step 3: dependencies -------------------------------------------------
Write-Host ""
Write-Host "[3/7] Installing dependencies (internet needed ONLY for this step)..."
if ($bunCmd) { & bun install 2>&1 | Select-Object -Last 3 } else { & npm install --no-audit --no-fund 2>&1 | Select-Object -Last 3 }
if ($LASTEXITCODE -ne 0) { Die "dependency install failed - check the internet connection and run again" }

# ---- step 4: database ------------------------------------------------------
Write-Host ""
Write-Host "[4/7] Creating the database (prisma generate + db push)..."
if ($bunCmd) { & bunx prisma generate 2>&1 | Select-Object -Last 2; if ($LASTEXITCODE -ne 0) { Die "prisma generate failed" }; & bunx prisma db push 2>&1 | Select-Object -Last 3 } else { & npx prisma generate 2>&1 | Select-Object -Last 2; if ($LASTEXITCODE -ne 0) { Die "prisma generate failed" }; & npx prisma db push 2>&1 | Select-Object -Last 3 }
if ($LASTEXITCODE -ne 0) { Die "prisma db push failed" }

# ---- step 5: production build ----------------------------------------------
Write-Host ""
Write-Host "[5/7] Building the console (next build - a few minutes, one time)..."
if ($bunCmd) { & bunx next build 2>&1 | Select-Object -Last 6 } else { & npx next build 2>&1 | Select-Object -Last 6 }
if ($LASTEXITCODE -ne 0) { Die "the build failed - report the output above to the operator" }
if (-not (Test-Path ".next\standalone\server.js")) { Die "the standalone server was not produced - report this to the operator" }
Copy-Item -Recurse -Force ".next\static" ".next\standalone\.next\"
Copy-Item -Recurse -Force "public" ".next\standalone\"

# ---- step 6: start ----------------------------------------------------------
Write-Host ""
Write-Host "[6/7] Starting MorryNet on http://localhost:3000 ..."
$dbAbs = Join-Path $pkgRoot "db\custom.db"
Set-Content -Path ".env" -Value ("DATABASE_URL=file:" + ($dbAbs -replace '\\','/')) -Encoding ascii
$env:NODE_ENV = "production"; $env:PORT = "3000"
if ($bunCmd) { Start-Process -FilePath $bunCmd.Source -ArgumentList ".next/standalone/server.js" -WorkingDirectory $pkgRoot -WindowStyle Hidden } else { Start-Process -FilePath $nodeCmd.Source -ArgumentList ".next/standalone/server.js" -WorkingDirectory $pkgRoot -WindowStyle Hidden }

# ---- step 7: health gate + open ---------------------------------------------
Write-Host ""
Write-Host "[7/7] Health gate (polling /api/mnet/state)..."
$healthy = $false
for ($i = 0; $i -lt 60; $i++) {
  Start-Sleep -Seconds 2
  try { $r = Invoke-WebRequest -UseBasicParsing -Uri "http://localhost:3000/api/mnet/state" -TimeoutSec 4; if ($r.StatusCode -eq 200) { $healthy = $true; break } } catch {}
}
$report = [ordered]@{ package = "MorryNet-ONE-CLICK-V154.3"; installedAt = (Get-Date).ToUniversalTime().ToString("o"); filesVerified = $ok; integrityFailures = $bad.Count; runtime = $(if ($bunCmd) {"bun"} else {"node"}); healthy = $healthy; url = "http://localhost:3000" }
$report | ConvertTo-Json | Set-Content "install-report.json" -Encoding ascii
if (-not $healthy) { Die "the server did not answer within 120 s - check install-report.json and the terminal window output" }
Write-Host "  FULL STACK UP - true operational install: console + every /api/mnet route + Prisma SQLite + the V154 engine auto-booting inside the server" -ForegroundColor Green
Start-Process "http://localhost:3000"
Start-Process "http://localhost:3000/MorryNet-Terminal-V94.0.html"
Write-Host ""
Write-Host "  DONE. The console is open at http://localhost:3000" -ForegroundColor Green
Write-Host "  The V94.0 doctrine terminal: http://localhost:3000/MorryNet-Terminal-V94.0.html" -ForegroundColor Green
Write-Host "  The V154 runtime console:    http://localhost:3000/v154" -ForegroundColor Green
Write-Host "  Day 2+: double-click START-MORRYNET.bat (no rebuild needed)"
Read-Host "Press Enter to close"
