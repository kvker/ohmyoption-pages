#!/usr/bin/env bash
# 部署 OhMyOption 官网静态页到 sh
# 用法：./deploy/deploy.sh        （本地执行，目标主机默认 sh）
set -euo pipefail

HOST="${HOST:-sh}"
APP=/srv/apps/ohmyoption-web
BUILD=/tmp/ohmyoption-build
SELF_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SITE_DIR="$SELF_DIR/.."

[[ -f "$SITE_DIR/index.html" ]] || { echo "缺少 $SITE_DIR/index.html" >&2; exit 1; }

trap 'ssh "$HOST" "sudo rm -rf $BUILD" >/dev/null 2>&1 || true' EXIT

echo "[deploy] 同步静态文件"
ssh "$HOST" "mkdir -p $BUILD/site"
rsync -a --delete \
  --exclude ".git" --exclude "deploy" --exclude "README.md" --exclude ".DS_Store" --exclude ".gitignore" \
  "$SITE_DIR/" "$HOST:$BUILD/site/"

echo "[deploy] 同步 compose 与 nginx 配置"
scp -q "$SELF_DIR/compose.yaml" "$HOST:$BUILD/compose.yaml"
scp -q "$SELF_DIR/nginx.conf" "$HOST:$BUILD/nginx.conf"

echo "[deploy] 安装并启动容器"
ssh "$HOST" "sudo mkdir -p $APP/site \
  && sudo rsync -a --delete $BUILD/site/ $APP/site/ \
  && sudo install -m 644 $BUILD/compose.yaml $APP/compose.yaml \
  && sudo install -m 644 $BUILD/nginx.conf $APP/nginx.conf \
  && cd $APP && sudo docker compose up -d --force-recreate"

echo "[deploy] 健康检查"
for _ in $(seq 1 20); do
  sleep 2
  if ssh "$HOST" "curl -fsS -m 3 http://127.0.0.1:8086/" >/dev/null 2>&1; then
    echo "[deploy] OK"
    ssh "$HOST" "sudo docker ps --filter name=ohmyoption-web --format '{{.Names}} | {{.Status}}'"
    exit 0
  fi
done

echo "[deploy] 健康检查失败" >&2
ssh "$HOST" "sudo docker logs --tail 30 ohmyoption-web" >&2
exit 1
