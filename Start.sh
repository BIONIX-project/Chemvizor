#!/usr/bin/env bash
# Локальная установка БИОНИКС. Файлы ключей остаются вне каталога поставки.
set -euo pipefail
set +x
cd -- "$(dirname -- "$0")"
fail() { printf '%s\n' "$*" >&2; exit 1; }

action=${1:-start}
[[ $action == start || $action == stop ]] || fail 'Используйте bash Start.sh или bash Stop.sh.'
command -v docker >/dev/null || fail 'Установите Docker Engine и Docker Compose.'
docker compose version </dev/null >/dev/null || fail 'Нужен плагин Docker Compose с командой docker compose.'
[[ $(docker info --format '{{.OSType}}' </dev/null | tr -d '\r') == linux ]] || fail 'Проверьте доступ к локальному Docker Engine в режиме Linux.'
if [[ $action == start ]]; then
    command -v curl >/dev/null || fail 'Установите curl для проверки готовности приложения.'
    [[ -r web/dist/index.html && -r api/api.Dockerfile ]] || fail 'Распакуйте архив полностью.'
fi

# Одно имя проекта и один набор ключей для всех запусков текущего пользователя.
# Не исполняем содержимое файла как команды. При конфликте создания не перезаписываем его.
umask 077
dir="${XDG_CONFIG_HOME:-$HOME/.config}/bionix"
[[ $dir == /* && ! -L "$dir" ]] || fail 'Укажите абсолютный путь к личному каталогу настроек.'
file="$dir/local.keys"
if [[ ! -e "$file" ]]; then
    [[ $action != stop ]] || fail 'Нет ключей установки для текущего пользователя.'
    mkdir -p -- "$dir"
    [[ -O "$dir" ]] || fail 'Проверьте владельца каталога настроек БИОНИКС.'
    chmod 700 -- "$dir"
    keys=$(od -An -v -N104 -tx1 /dev/urandom | tr -d '[:space:]')
    [[ $keys =~ ^[0-9a-f]{208}$ ]] || fail 'Не удалось создать ключи.'
    ( set -o noclobber; printf '%s\n' "$keys" > "$file" )
fi
[[ -f "$file" && ! -L "$file" && -O "$file" ]] || fail 'Проверьте файл ключей и его владельца.'
chmod 600 -- "$file"
keys=$(<"$file")
[[ $keys =~ ^[0-9a-f]{208}$ ]] || fail 'Файл ключей повреждён. Восстановите его из резервной копии.'
project="bionix-${keys:0:16}"
export POSTGRES_PASSWORD="${keys:16:64}" APP_DB_PASSWORD="${keys:80:64}" TOTP_KEY="${keys:144:64}"
unset keys
compose=(docker compose -p "$project" -f compose.local.yaml)
if [[ $action == stop ]]; then
    "${compose[@]}" stop
    exit 0
fi
"${compose[@]}" config -q </dev/null
"${compose[@]}" up -d --build </dev/null || fail 'Не удалось запустить БИОНИКС. Проверьте сеть и свободный порт 8180.'

# Код 401 подтверждает, что запрос без сессии дошёл до защищённого API через Caddy.
url=http://127.0.0.1:8180
code=''
for ((n=0; n<60; n++)); do
    code=$(curl --noproxy '*' -s -o /dev/null --max-time 3 -w '%{http_code}' "$url/api/v1/auth/me" || true)
    [[ $code == 401 ]] && break
    sleep 1
done
[[ $code == 401 ]] || fail 'Приложение не ответило. Проверьте состояние контейнеров командой docker ps -a.'
existing=$("${compose[@]}" exec -T db psql -U bionix -d bionix -Atc 'SELECT 1 FROM users LIMIT 1' </dev/null)
if [[ -z "$existing" ]]; then
    printf '%s\n' 'Первый запуск. Логин planner. Придумайте пароль от 14 до 1024 символов. Ввод скрыт.'
    IFS= read -r -s -p 'Пароль: ' first
    printf '\n'
    IFS= read -r -s -p 'Повторите пароль: ' again
    printf '\n'
    [[ -n "$first" && "$first" == "$again" ]] || fail 'Пароли не совпали или пусты. Повторите запуск.'
    # Пароль передаётся только в stdin. Длину и допустимость проверяет серверный CLI.
    printf '%s\n' "$first" | "${compose[@]}" run --rm --no-deps -T migrate python -m app.cli planner --role planner --password-stdin
    unset first again
fi
printf 'БИОНИКС запущен. Откройте в браузере %s/\n' "$url"
