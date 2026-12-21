param([string]$TargetMac, [switch]$LocalTest)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$package = Get-Content -Raw -Encoding UTF8 (Join-Path $root 'package.json') | ConvertFrom-Json
$release = Join-Path $root 'release'
$buildId = [Guid]::NewGuid().ToString('N')
$staging = Join-Path $release ('.work-' + $buildId)
$destination = Join-Path (Join-Path $release $(if ($LocalTest) { 'local-test' } else { 'unsigned' })) $buildId
$setupName = 'Crane-3D-Setup-' + $package.version + '-x64.exe'

if (!$PSBoundParameters.ContainsKey('TargetMac')) {
  $TargetMac = Read-Host 'Target physical adapter MAC (e.g. 02-12-34-56-78-9A)'
}
$TargetMac = $TargetMac.Trim()
if ($TargetMac -notmatch '\A(?:[0-9a-f]{12}|(?:[0-9a-f]{2}-){5}[0-9a-f]{2}|(?:[0-9a-f]{2}:){5}[0-9a-f]{2})\z') {
  throw 'Provide one MAC address as 12 hex digits, with optional hyphens or colons.'
}
$TargetMac = ($TargetMac -replace '[:-]', '').ToUpperInvariant()
if ($TargetMac -eq '000000000000' -or $TargetMac[1] -notmatch '[02468ACE]') {
  throw 'Target MAC must be a nonzero unicast address.'
}

Push-Location $root
try {
  & npm.cmd run build
  if ($LASTEXITCODE -ne 0) { throw 'Vite build failed.' }
  $env:CRANE_INSTALLER_TARGET_MAC = $TargetMac
  & node.exe (Join-Path $PSScriptRoot 'build-windows.cjs') $staging
  if ($LASTEXITCODE -ne 0) { throw 'Windows packaging failed.' }

  $setup = Join-Path $staging $setupName
  if ((Get-AuthenticodeSignature -LiteralPath $setup).Status -ne 'NotSigned') {
    throw 'Expected an unsigned Windows installer.'
  }
  New-Item -ItemType Directory -Force -Path $destination | Out-Null
  Copy-Item -LiteralPath $setup -Destination (Join-Path $destination $setupName) -Force
  Write-Host ('Installer: ' + (Join-Path $destination $setupName))
} finally {
  Remove-Item Env:CRANE_INSTALLER_TARGET_MAC -ErrorAction SilentlyContinue
  if (Test-Path -LiteralPath $staging) { Remove-Item -LiteralPath $staging -Recurse -Force }
  Pop-Location
}
