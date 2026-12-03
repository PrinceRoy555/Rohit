# Create and verify timestamped complete private source backup outside OneDrive
$ErrorActionPreference = 'Stop'

$src = 'C:\Users\ASUS\OneDrive\Desktop\rohitwork'
$timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$backupRoot = 'C:\Users\ASUS\rohitwork-backups'
$backupDir = Join-Path $backupRoot "backup-$timestamp"
$restoreDir = Join-Path $backupRoot "restore-test-$timestamp"

Write-Host "=================================================================="
Write-Host "   ROHITWORK CRM — COMBINED RELEASE SOURCE BACKUP & VERIFICATION "
Write-Host "=================================================================="
Write-Host "[Source]: $src"
Write-Host "[Target]: $backupDir"

if (Test-Path $backupDir) {
    throw "Target backup directory already exists: $backupDir. Aborting to avoid overwrite."
}

New-Item -ItemType Directory -Path $backupDir -Force | Out-Null

# Exclude patterns (regular expressions)
$excludePatterns = @(
    '\\node_modules(\\.*)?$',
    '\\\.vercel\\output(\\.*)?$',
    '\\dist(\\.*)?$',
    '\\\.env(\.local|\.production)?$'
)

# Collect files to copy
$files = Get-ChildItem -Path $src -Recurse -File | Where-Object {
    $full = $_.FullName
    $skip = $false
    foreach ($p in $excludePatterns) {
        if ($full -match $p) {
            $skip = $true
            break
        }
    }
    -not $skip
}

Write-Host "Copying $($files.Count) files into backup repository..."
$manifest = @()

foreach ($file in $files) {
    $relative = $file.FullName.Substring($src.Length).TrimStart('\', '/')
    $destFile = Join-Path $backupDir $relative
    $destFolder = Split-Path -Parent $destFile
    if (-not (Test-Path $destFolder)) {
        New-Item -ItemType Directory -Path $destFolder -Force | Out-Null
    }
    Copy-Item -LiteralPath $file.FullName -Destination $destFile -Force

    $hash = (Get-FileHash -LiteralPath $destFile -Algorithm SHA256).Hash
    $manifest += [PSCustomObject]@{
        Path   = $relative.Replace('\', '/')
        SHA256 = $hash
        Size   = $file.Length
    }
}

$manifestPath = Join-Path $backupDir 'MANIFEST-SHA256.json'
$manifest | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $manifestPath -Encoding UTF8
Write-Host "✓ Backup completed: $($files.Count) files saved with SHA-256 manifest."

# -------------------------------------------------------------
# RESTORATION VERIFICATION
# -------------------------------------------------------------
Write-Host "`n>>> Verifying restoration in isolated directory: $restoreDir..."
if (Test-Path $restoreDir) {
    Remove-Item -LiteralPath $restoreDir -Recurse -Force
}
New-Item -ItemType Directory -Path $restoreDir -Force | Out-Null

# Copy backup to restoreDir
$backupFiles = Get-ChildItem -Path $backupDir -Recurse -File | Where-Object { $_.Name -ne 'MANIFEST-SHA256.json' }
foreach ($bf in $backupFiles) {
    $rel = $bf.FullName.Substring($backupDir.Length).TrimStart('\', '/')
    $rDest = Join-Path $restoreDir $rel
    $rParent = Split-Path -Parent $rDest
    if (-not (Test-Path $rParent)) {
        New-Item -ItemType Directory -Path $rParent -Force | Out-Null
    }
    Copy-Item -LiteralPath $bf.FullName -Destination $rDest -Force
}

# Verify checksums
$verifiedCount = 0
$mismatchCount = 0
foreach ($entry in $manifest) {
    $restoredFile = Join-Path $restoreDir ($entry.Path.Replace('/', '\'))
    if (-not (Test-Path $restoredFile)) {
        Write-Error "Missing restored file: $($entry.Path)"
        $mismatchCount++
        continue
    }
    $rHash = (Get-FileHash -LiteralPath $restoredFile -Algorithm SHA256).Hash
    if ($rHash -ne $entry.SHA256) {
        Write-Error "Checksum mismatch on $($entry.Path): expected $($entry.SHA256), got $rHash"
        $mismatchCount++
    } else {
        $verifiedCount++
    }
}

Write-Host "Restoration Verification Results: $verifiedCount / $($manifest.Count) checksums verified."
if ($mismatchCount -eq 0) {
    Write-Host "✓ VERIFICATION SUCCESSFUL: 100% SHA-256 integrity confirmed!"
} else {
    throw "Verification FAILED with $mismatchCount mismatched/missing files. Aborting!"
}

# Record backup info
$totalBytes = ($manifest | Measure-Object -Property Size -Sum).Sum
Write-Host "Total Backup Payload: $($manifest.Count) files ($([Math]::Round($totalBytes / 1MB, 2)) MB)"
Write-Host "Backup Directory: $backupDir"
Write-Host "Restoration Directory: $restoreDir"
