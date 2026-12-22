#!/usr/bin/env bash
set -euo pipefail
cd /var/www/rshq-new
old=/root/rshq-blog-retirement-20261220-105314
conf=/etc/nginx/snippets/rshq-public-routes.conf
files=(src/seo/model.ts src/pages/Reading.tsx scripts/build-seo.mjs scripts/build-nginx.mjs vercel.json package.json)
test -s "$old/dist/ar/blog/index.html"
grep -Fq 'location = /ar/blog {' "$old/nginx-public-routes.conf"
grep -q 'return 410' "$conf" || { echo 'Retirement rule missing. No changes.'; exit 1; }
for f in "${files[@]}"; do test -s "$old/source/$f"; done
save=$(mktemp -d /root/rshq-before-restore.XXXXXX)
echo "Backup: $save"
cp -a "$conf" "$save/nginx.conf"
cp -a --parents "${files[@]}" deployment/nginx-public-routes.conf "$save/"
stage=$(mktemp -d .restore-blog.XXXXXX)
cp -a "$old/dist" "$stage/dist"
runuser -u www-data -- test -r "$PWD/dist/index.html"
rollback() {
  set +e
  cp -a "$save/nginx.conf" "$conf"
  for f in "${files[@]}" deployment/nginx-public-routes.conf; do cp -a "$save/$f" "$f"; done
  if test -d "$stage/previous"; then
    if test -d dist; then mv dist "$stage/failed"; fi
    mv "$stage/previous" dist
  fi
  nginx -t && systemctl reload nginx
  echo "Restore failed. Check $save"
}
trap rollback ERR
cp -a "$old/nginx-public-routes.conf" "$conf"
nginx -t
for f in "${files[@]}"; do cp -a "$old/source/$f" "$f"; done
cp "$conf" deployment/nginx-public-routes.conf
mv dist "$stage/previous"
mv "$stage/dist" dist
systemctl reload nginx
check_page() {
  for n in {1..10}; do
    if curl -kfsS --max-time 5 --resolve rshqiq.com:443:127.0.0.1 "https://rshqiq.com/$1" -o "$save/test.html" && grep -Fq "href=\"https://rshqiq.com/$1\"" "$save/test.html"; then
      echo "OK /$1"
      return 0
    fi
    sleep 1
  done
  return 1
}
check_page ar/blog
check_page ar/login
check_page fr/blog
check_page en/blog
trap - ERR
echo 'Blog restored'
