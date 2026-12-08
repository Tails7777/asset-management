$ErrorActionPreference = 'Stop'
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $dir
$enc = New-Object System.Text.UTF8Encoding($false)

if (-not (Test-Path 'index.html')) { Write-Host 'NO index.html' -ForegroundColor Red; exit 1 }
if (-not (Test-Path 'design.css')) { Write-Host 'NO design.css' -ForegroundColor Red; exit 1 }

$t = [IO.File]::ReadAllText((Resolve-Path 'index.html'), [Text.Encoding]::UTF8)
[IO.File]::WriteAllText("$dir\index.backup.html", $t, $enc)
Write-Host ('Backup OK | source chars: ' + $t.Length) -ForegroundColor Cyan

$css = [IO.File]::ReadAllText((Resolve-Path 'design.css'), [Text.Encoding]::UTF8).Trim()
$m = [regex]::Match($t, '(?s)<style>.*?</style>')
if (-not $m.Success) { Write-Host 'STYLE BLOCK NOT FOUND' -ForegroundColor Red; exit 1 }
$t = $t.Substring(0, $m.Index) + $css + $t.Substring($m.Index + $m.Length)
Write-Host 'CSS replaced' -ForegroundColor Green

$pal = "const C={blue:'#6366F1',violet:'#8B5CF6',cyan:'#22D3EE',green:'#10B981',acid:'#10B981',amber:'#F59E0B',orange:'#FB923C',red:'#F43F5E',magenta:'#EC4899',dim:'#64748B'};"
$t = [regex]::Replace($t, "const C=\{blue:'#3D7BFF'.*?\};", $pal, 1)
Write-Host 'JS palette replaced' -ForegroundColor Green

$t = [regex]::Replace($t, 'rgba\(126,142,204,', 'rgba(148,163,184,')
$t = $t.Replace('fill="#E9EDFC"', 'fill="#F1F5F9"')
$t = $t.Replace('fill="#6C7599"', 'fill="#64748B"')
$t = [regex]::Replace($t, "'linear-gradient\(90deg,'\+(C\.\w+)\+','\+C\.\w+\+'\)'", '$1')
$t = $t.Replace('background:rgba(255,61,203,.22)', 'background:var(--line)')
Write-Host 'JS colors fixed' -ForegroundColor Green

$bad = @('#3D7BFF','#3DDC97','#A3E635','#FFB020','#FF8A3D','#FF4D6D','#FF3DCB','#E9EDFC','#A7AFCE','#6C7599','255,61,203','126,142,204') | Where-Object { $t.Contains($_) }
if ($bad) { Write-Host ('LEFTOVERS: ' + ($bad -join ', ')) -ForegroundColor Yellow } else { Write-Host 'No neon leftovers' -ForegroundColor Green }

[IO.File]::WriteAllText("$dir\index.html", $t, $enc)
Write-Host ('DONE: index.html (' + $t.Length + ' chars)') -ForegroundColor Cyan