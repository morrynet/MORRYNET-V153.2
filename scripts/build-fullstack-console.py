#!/usr/bin/env python3
"""build-fullstack-console.py — V153.6 — THE COMPLETE FULLSTACK INSTALLABLE CONSOLE.

The operator's ask, verbatim: "DOWNLOAD THE COMPLETE SITE
morrynet-5beu.zai-ai.site/" — "AS A COMPLETE FULLSTACK INSTALLABLE CONSOLE".

The site IS this Next.js 16 application. This script packages the whole
installable console — source, configuration, prisma schema, the current-wave
public assets (the V94.0 terminal + the integrity report), the candle
archives, the MT5 bridge package, the build/ops scripts and the one-command
installers — into one ZIP with a per-file sha256 manifest, so the console can
be installed and run anywhere Bun or Node runs (Linux · macOS · Windows).

Run: python3 scripts/build-fullstack-console.py
"""
import hashlib
import io
import json
import os
import shutil
import stat
import sys
import zipfile

ROOT = "/home/z/my-project"
STAGE = os.path.join(ROOT, "build-stage", "MorryNet-Fullstack-Console-V153.6")
ZIP_OUT = os.path.join(ROOT, "download", "MorryNet-Fullstack-Console-V153.6.zip")
MANIFEST_OUT = os.path.join(ROOT, "download", "morrynet-v153.6-console-manifest.json")

DIRS = [
    "src",
    "prisma",
    "fx-data",
    "bridge",
    "mini-services",
    "examples",
    "tests",
    "scripts",
]
FILES = [
    "package.json",
    "bun.lock",
    "tsconfig.json",
    "next.config.ts",
    "tailwind.config.ts",
    "postcss.config.mjs",
    "components.json",
    "eslint.config.mjs",
    "next-env.d.ts",
    "AGENTS.md",
    "README.md",
]
PUBLIC_FILES = [
    "MorryNet-Terminal-V94.0.html",
    "morrynet-v94.0-integrity-report.json",
    "monitor-terminal-integrity.sh",
    "MorryNet-Terminal-Windows.bat",
    "mnet-launcher.ps1",
    "mnet-offline.ps1",
    "logo.svg",
    "morrynet-logo.svg",
    "morrynet-pipeline-lock.json",
]
PUBLIC_DIRS = ["data"]

bad = 0


def fail(msg):
    global bad
    print("FAIL " + msg)
    bad += 1


def copy_tree(src, dst, skip_ext=(".pyc",), skip_dirs=("__pycache__", ".pytest_cache")):
    for base, dirs, files in os.walk(src):
        dirs[:] = [d for d in dirs if d not in skip_dirs]
        rel = os.path.relpath(base, src)
        target = dst if rel == "." else os.path.join(dst, rel)
        os.makedirs(target, exist_ok=True)
        for f in files:
            if f.endswith(skip_ext):
                continue
            shutil.copy2(os.path.join(base, f), os.path.join(target, f))


def main():
    if os.path.isdir(STAGE):
        shutil.rmtree(STAGE)
    os.makedirs(STAGE)

    # ---- the source tree -------------------------------------------------
    for d in DIRS:
        src = os.path.join(ROOT, d)
        if not os.path.isdir(src):
            fail("missing source dir " + d)
            continue
        copy_tree(src, os.path.join(STAGE, d))
    for f in FILES:
        src = os.path.join(ROOT, f)
        if not os.path.isfile(src):
            fail("missing file " + f)
            continue
        shutil.copy2(src, os.path.join(STAGE, f))

    # ---- the current-wave public assets ----------------------------------
    pub = os.path.join(STAGE, "public")
    os.makedirs(pub, exist_ok=True)
    for f in PUBLIC_FILES:
        src = os.path.join(ROOT, "public", f)
        if not os.path.isfile(src):
            fail("missing public asset " + f)
            continue
        shutil.copy2(src, os.path.join(pub, f))
    for d in PUBLIC_DIRS:
        src = os.path.join(ROOT, "public", d)
        if os.path.isdir(src):
            copy_tree(src, os.path.join(pub, d))

    # ---- the install surface ---------------------------------------------
    write_install_surface(STAGE)

    # ---- the manifest -----------------------------------------------------
    entries = []
    for base, dirs, files in os.walk(STAGE):
        dirs.sort()
        for f in sorted(files):
            p = os.path.join(base, f)
            rel = os.path.relpath(p, STAGE).replace(os.sep, "/")
            data = open(p, "rb").read()
            entries.append({
                "path": rel,
                "bytes": len(data),
                "sha256": hashlib.sha256(data).hexdigest(),
            })
    manifest = {
        "product": "MorryNet Fullstack Installable Console",
        "version": "V153.6",
        "codename": "THE FLAT 2% RISK DECISION",
        "site": "https://morrynet-5beu.zai-ai.site/",
        "stack": "Next.js 16 (App Router) + React 19 + Tailwind 4 + Prisma 6 (SQLite) + Bun runtime",
        "files": len(entries),
        "bytes": sum(e["bytes"] for e in entries),
        "entries": entries,
    }
    with io.open(os.path.join(STAGE, "MANIFEST.json"), "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, indent=1)

    # ---- the ZIP (fixed timestamps -> reproducible bytes) -----------------
    os.makedirs(os.path.dirname(ZIP_OUT), exist_ok=True)
    if os.path.exists(ZIP_OUT):
        os.remove(ZIP_OUT)
    with zipfile.ZipFile(ZIP_OUT, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for base, dirs, files in os.walk(STAGE):
            dirs.sort()
            for f in sorted(files):
                p = os.path.join(base, f)
                rel = os.path.relpath(p, STAGE).replace(os.sep, "/")
                zi = zipfile.ZipInfo("MorryNet-Fullstack-Console-V153.6/" + rel, date_time=(2026, 12, 30, 0, 0, 0))
                zi.compress_type = zipfile.ZIP_DEFLATED
                mode = 0o755 if (os.stat(p).st_mode & stat.S_IXUSR) else 0o644
                zi.external_attr = (0o100000 + mode) << 16
                with open(p, "rb") as fh:
                    z.writestr(zi, fh.read())

    zbytes = os.path.getsize(ZIP_OUT)
    zsha = hashlib.sha256(open(ZIP_OUT, "rb").read()).hexdigest()
    summary = {
        "product": manifest["product"],
        "version": manifest["version"],
        "codename": manifest["codename"],
        "zip": os.path.basename(ZIP_OUT),
        "zipBytes": zbytes,
        "zipSha256": zsha,
        "files": manifest["files"],
        "uncompressedBytes": manifest["bytes"],
        "site": manifest["site"],
    }
    with io.open(MANIFEST_OUT, "w", encoding="utf-8") as fh:
        json.dump(summary, fh, indent=2)

    print("console package: %d files · %.1f MB unpacked" % (manifest["files"], manifest["bytes"] / 1048576))
    print("wrote %s — %.1f MB · sha256 %s" % (os.path.basename(ZIP_OUT), zbytes / 1048576, zsha))
    if bad:
        print("CONSOLE PACKAGE FAILED (%d)" % bad)
        return 1
    print("FULLSTACK CONSOLE OK — V153.6 · %d files · sha256 %s" % (manifest["files"], zsha[:16]))
    return 0


def write_install_surface(stage):
    """the one-command installers + the INSTALL guide (relative DB path — the
    package runs from wherever it is unzipped)"""
    install_md = """# MorryNet Fullstack Installable Console — V153.6
## THE FLAT 2% RISK DECISION

The complete site **https://morrynet-5beu.zai-ai.site/** as an installable,
locally served fullstack console: Next.js 16 frontend + the complete backend
(every `/api/mnet/*` route: live book, AI signals, governance, neural, cards,
confluence, dossier, rail, portals, backtest, MT5 link) + Prisma/SQLite
persistence + the V94.0 doctrine terminal.

### Prerequisites
- **Bun 1.3+** (recommended) or **Node 20+**
- ~1.5 GB disk (dependencies + build)
- Internet **only** for `bun install` (the dependencies). Everything the
  console serves at runtime — the candle archives, the terminal, the doctrine
  datasets — rides this package.

### Install and run (Linux / macOS)
```bash
unzip MorryNet-Fullstack-Console-V153.6.zip
cd MorryNet-Fullstack-Console-V153.6
bash setup.sh          # bun install -> prisma generate -> db push -> build -> start
```
Manual equivalent:
```bash
bun install
bun x prisma generate
bun x prisma db push
bun run build
bun run start          # http://localhost:3000
```

### Install and run (Windows)
Unzip, then double-click **`setup.bat`** (it runs `setup.ps1`):
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File setup.ps1
```
Manual equivalent: `bun install`, `bun x prisma generate`,
`bun x prisma db push`, `bun run build`, `bun run start`.

### If your shell already exports DATABASE_URL
Prisma prefers an exported `DATABASE_URL` over the package `.env`, which would
point the console at another machine's database. Either unset it for the
install (`env -u DATABASE_URL bash setup.sh`) or export the package path:
```bash
export DATABASE_URL="file:../db/custom.db"
```

### The Windows one-file app (companion artifact)
`MorryNet-Offline-Setup-V153.6.zip` carries **`MorryNet-Server.exe`** — the
same backend and frontend compiled by Bun into ONE Windows x64 executable
(93 MB, zero install, zero admin, zero network). Unzip and double-click
`INSTALL-MorryNet.bat`, or run `MorryNet-Terminal.bat` portably. The compiled
server binds `http://localhost:8799`, owns its own SQLite database under
`data/`, and answers every console route this source package serves.

### Node instead of Bun
```bash
npm install
npx prisma generate && npx prisma db push
npm run build
node .next/standalone/server.js
```

### What is inside
| Path | Role |
| --- | --- |
| `src/app` | the site + every API route (the backend) |
| `src/lib/mnet` | the engine: risk, live book, AI, governance, neural, patterns |
| `prisma/schema.prisma` | the database schema (SQLite) |
| `fx-data/` | the candle archives the engine reads |
| `public/MorryNet-Terminal-V94.0.html` | the standalone doctrine terminal (all consoles) |
| `public/morrynet-v94.0-integrity-report.json` | the terminal integrity attestation |
| `bridge/` | the MT5 zero-touch bridge package (Python) |
| `scripts/` | build, packaging, integrity and ops scripts |
| `MANIFEST.json` | every file's byte size + sha256 |

### Ports
- **3000** — the console (frontend + backend)
- **8765** — the MT5 bridge (only when `bridge/morrynet_bridge.py` runs)

### Verify the install
```bash
curl -s localhost:3000/api/mnet/state | head -c 200
curl -s localhost:3000/api/mnet/offline
bash public/monitor-terminal-integrity.sh
```

### Risk doctrine (burned into every surface)
Every position risks **2% of the current balance** at its stop distance
(0.01-lot broker-minimum floor, no lot ceiling). There is **no** per-combo,
per-day or portfolio risk gating: every qualified and allowed combo has all
its positions sent to MT5 in real time.
"""
    setup_sh = """#!/usr/bin/env bash
# MorryNet Fullstack Console V153.6 — one-command install (Bun/Node).
set -euo pipefail
cd "$(dirname "$0")"
echo "== MorryNet Fullstack Console V153.6 — THE FLAT 2% RISK DECISION =="
if ! command -v bun >/dev/null 2>&1; then
  echo "== Bun absent — installing (curl -fsSL https://bun.sh/install | bash) =="
  curl -fsSL https://bun.sh/install | bash
  export PATH="$HOME/.bun/bin:$PATH"
fi
echo "== Bun $(bun --version) =="
if [ ! -f .env ]; then printf 'DATABASE_URL="file:../db/custom.db"\\n' > .env; fi
mkdir -p db
bun install
bun x prisma generate
bun x prisma db push
bun run build
echo "== the console is building done — starting on http://localhost:3000 =="
exec bun run start
"""
    setup_ps1 = """# MorryNet Fullstack Console V153.6 — one-command install (Windows, Bun/Node).
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
Write-Host "== MorryNet Fullstack Console V153.6 - THE FLAT 2% RISK DECISION =="
if (-not (Get-Command bun -ErrorAction SilentlyContinue)) {
  Write-Host "== Bun absent - installing =="
  irm bun.sh/install.ps1 | iex
  $env:PATH = "$HOME\\.bun\\bin;$env:PATH"
}
Write-Host "== Bun $(bun --version) =="
if (-not (Test-Path .env)) { Set-Content -Path .env -Value 'DATABASE_URL="file:../db/custom.db"' }
New-Item -ItemType Directory -Force -Path db | Out-Null
bun install
bun x prisma generate
bun x prisma db push
bun run build
Write-Host "== starting on http://localhost:3000 =="
bun run start
"""
    setup_bat = """@echo off
rem MorryNet Fullstack Console V153.6 - one-command installer (wraps setup.ps1)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup.ps1"
pause
"""
    env_example = 'DATABASE_URL="file:../db/custom.db"\n'
    files = {
        "INSTALL.md": install_md,
        "setup.sh": setup_sh,
        "setup.ps1": setup_ps1,
        "setup.bat": setup_bat,
        ".env.example": env_example,
    }
    for name, body in files.items():
        p = os.path.join(stage, name)
        with io.open(p, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(body)
        if name.endswith(".sh"):
            os.chmod(p, 0o755)


if __name__ == "__main__":
    sys.exit(main())
