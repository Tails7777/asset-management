# Запуск smoke-проверки в headless Edge и выгрузка DOM в .tmp_dom.html
# Запуск из корня репозитория: powershell -ExecutionPolicy Bypass -File tools/smoke_run.ps1
param([string]$Page = '.tmp_smoke.html')
$e = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$u = 'file:///' + ((Resolve-Path $Page).Path -replace '\\', '/' -replace ' ', '%20')
$t = Join-Path $env:TEMP ('efros-smoke-' + (Get-Random))
$p = Start-Process -FilePath $e -ArgumentList @('--headless=new', '--disable-gpu', '--no-first-run', "--user-data-dir=$t", '--allow-file-access-from-files', '--enable-logging=stderr', '--virtual-time-budget=8000', '--dump-dom', $u) -RedirectStandardOutput '.tmp_dom.html' -RedirectStandardError '.tmp_err.txt' -PassThru -WindowStyle Hidden
$p | Wait-Process -Timeout 90 -ErrorAction SilentlyContinue
if (!$p.HasExited) { $p.Kill() }
'dom bytes: ' + (Get-Item '.tmp_dom.html').Length
