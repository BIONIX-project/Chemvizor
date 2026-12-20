param([switch]$Stop,[switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (-not (Get-Command docker.exe -ErrorAction SilentlyContinue)) { throw 'Установите Docker Desktop и включите контейнеры Linux.' }
$engine = docker info --format '{{.OSType}}'
if ($LASTEXITCODE -ne 0 -or $engine -ne 'linux') { throw 'Запустите Docker Desktop в режиме Linux и повторите запуск.' }
$dir = Join-Path $env:LOCALAPPDATA 'BionixDocker'
$file = Join-Path $dir 'local.keys'
# Идентификатор установки и три независимых ключа защищены DPAPI текущего пользователя.
# Они остаются за пределами распакованной папки при обновлении или передаче архива.
if (-not (Test-Path -LiteralPath $file)) {
    if ($Stop) { throw 'Для этого пользователя нет локальной установки.' }
    [void][IO.Directory]::CreateDirectory($dir)
    $bytes = New-Object byte[] 104
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    $hex = [BitConverter]::ToString($bytes).Replace('-','').ToLowerInvariant()
    $protected = ConvertFrom-SecureString (ConvertTo-SecureString $hex -AsPlainText -Force)
    $stream = [IO.File]::Open($file,'CreateNew','Write','None')
    try {
        $data = [Text.Encoding]::ASCII.GetBytes($protected)
        $stream.Write($data,0,$data.Length)
    } finally { $stream.Dispose() }
}
$secure = ConvertTo-SecureString ([IO.File]::ReadAllText($file))
$keys = [Net.NetworkCredential]::new('', $secure).Password
if ($keys -notmatch '^[a-f0-9]{208}$') { throw 'Не удалось прочитать ключи установки.' }
$project = 'bionix-' + $keys.Substring(0,16)
$env:POSTGRES_PASSWORD = $keys.Substring(16,64)
$env:APP_DB_PASSWORD = $keys.Substring(80,64)
$env:TOTP_KEY = $keys.Substring(144,64)
$compose = @('compose','-p',$project,'-f','compose.local.yaml')
if ($Stop) {
    docker @compose stop
    exit $LASTEXITCODE
}
if (-not (Test-Path -LiteralPath 'web/dist/index.html')) { throw 'Распакуйте архив полностью.' }
docker @compose config -q
if ($LASTEXITCODE) { throw 'Проверьте версию Docker Compose.' }
docker @compose up -d --build
if ($LASTEXITCODE) { throw 'Не удалось запустить контейнеры. Проверьте подключение к интернету и порт 8180.' }
# Проверяем ответ защищённого API через тот же прокси, что и у браузера.
$url = 'http://127.0.0.1:8180'
$ready = $false
for ($n=0; $n -lt 60; $n++) {
    try { Invoke-WebRequest "$url/api/v1/auth/me" -UseBasicParsing -TimeoutSec 3 | Out-Null }
    catch {
        if ($_.Exception.Response -and [int]$_.Exception.Response.StatusCode -eq 401) { $ready=$true; break }
    }
    Start-Sleep 1
}
if (-not $ready) { throw 'FastAPI не ответил. Проверьте контейнеры в Docker Desktop.' }
$existing = docker @compose exec -T db psql -U bionix -d bionix -Atc 'SELECT 1 FROM users LIMIT 1'
if ($LASTEXITCODE) { throw 'Не удалось проверить пользователей.' }
if (-not $existing) {
    Write-Host 'Первый запуск. Логин planner. Придумайте пароль от 14 символов. При вводе он не отображается.'
    $first = Read-Host 'Пароль' -AsSecureString
    $again = Read-Host 'Повторите пароль' -AsSecureString
    $value = [Net.NetworkCredential]::new('', $first).Password
    if ($value.Length -lt 14 -or $value.Length -gt 1024 -or $value -cne [Net.NetworkCredential]::new('', $again).Password) {
        throw 'Пароли не совпадают или длина вне пределов 14–1024 символов. Повторите запуск.'
    }
    # Отправляем пароль только по stdin в UTF-8. Не помещаем его в аргументы, файлы и окружение.
    $OutputEncoding = [Text.UTF8Encoding]::new($false)
    $value | docker @compose run --rm --no-deps -T migrate python -m app.cli planner --role planner --password-stdin
    $value = $null
    if ($LASTEXITCODE) { throw 'Не удалось создать планировщика. Повторите запуск.' }
}
Write-Host "БИОНИКС запущен. $url"
if (-not $NoBrowser) { Start-Process -FilePath $url -WindowStyle Hidden }