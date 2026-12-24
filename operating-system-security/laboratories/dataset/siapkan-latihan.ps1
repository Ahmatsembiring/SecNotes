# Menyalin dataset latihan ke C:\LatihanOS. Aman dijalankan ulang: folder lama
# diganti nama menjadi C:\LatihanOS.lama-<waktu>, tidak pernah dihapus.
$ErrorActionPreference = 'Stop'
$sumber = $PSScriptRoot
$tujuan = 'C:\LatihanOS'
if (Test-Path -LiteralPath $tujuan) {
    $cadangan = '{0}.lama-{1}' -f $tujuan, (Get-Date -Format 'yyyyMMdd-HHmmss')
    Move-Item -LiteralPath $tujuan -Destination $cadangan
    Write-Output "Folder lama dipindahkan ke $cadangan"
}
New-Item -ItemType Directory -Path $tujuan | Out-Null
foreach ($item in 'catatan.txt', 'data', 'log', 'proyek', 'arsip') {
    Copy-Item -LiteralPath (Join-Path $sumber $item) -Destination $tujuan -Recurse
}
Write-Output "Dataset siap di $tujuan"
