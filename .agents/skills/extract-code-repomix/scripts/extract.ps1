<#
.SYNOPSIS
    Packs the Chicken Saga codebase into code-archive/ using Repomix.

.DESCRIPTION
    Generates a single AI-ready codebase snapshot inside <repo-root>/code-archive/
    while excluding dependencies, build outputs, lockfiles, and agent config noise.
#>
[CmdletBinding()]
param(
    [ValidateSet('markdown', 'xml', 'plain')]
    [string]$Style = 'markdown',

    [switch]$IncludeLockfile,
    [switch]$IncludeDiffs,
    [switch]$IncludeLogs,
    [switch]$Compress,
    [switch]$Timestamp
)

$ErrorActionPreference = 'Stop'

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..\..')).Path
$ArchiveDir = Join-Path $RepoRoot 'code-archive'

if (-not (Test-Path $ArchiveDir)) {
    New-Item -ItemType Directory -Path $ArchiveDir -Force | Out-Null
}

$ExtMap = @{
    markdown = 'md'
    xml      = 'xml'
    plain    = 'txt'
}
$Ext = $ExtMap[$Style]

$FileName = if ($Timestamp) {
    $Stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
    "chicken-saga-$Stamp.$Ext"
} else {
    "chicken-saga-codebase.$Ext"
}
$OutputPath = Join-Path $ArchiveDir $FileName

$IgnorePatterns = @('code-archive/**', '.agents/**')
if (-not $IncludeLockfile) {
    $IgnorePatterns += 'pnpm-lock.yaml'
}

$RepomixArgs = @(
    '--yes',
    'repomix',
    '.',
    '--style', $Style,
    '--ignore', ($IgnorePatterns -join ','),
    '--output', $OutputPath
)

if ($Style -in @('markdown', 'xml')) {
    $RepomixArgs += '--parsable-style'
}
if ($IncludeDiffs) {
    $RepomixArgs += '--include-diffs'
}
if ($IncludeLogs) {
    $RepomixArgs += '--include-logs'
}
if ($Compress) {
    $RepomixArgs += '--compress'
}

Push-Location $RepoRoot
try {
    & npx @RepomixArgs
    if ($LASTEXITCODE -ne 0) {
        throw "repomix exited with code $LASTEXITCODE"
    }
} finally {
    Pop-Location
}

if (-not (Test-Path $OutputPath)) {
    throw "Expected output file was not created: $OutputPath"
}

$Item = Get-Item $OutputPath
$SizeKB = [math]::Round($Item.Length / 1KB, 1)
Write-Output "Archive ready: $($Item.FullName) ($SizeKB KB)"
