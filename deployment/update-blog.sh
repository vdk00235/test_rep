#!/bin/bash
set -euo pipefail
bundle=$(cd "$(dirname "$0")/.." && pwd)
cd /var/www/rshq-new
conf=/etc/nginx/snippets/rshq-public-routes.conf
test -s "$bundle/dist/ar/blog/index.html"
test -s "$conf"
test -s dist/index.html
save=$(mktemp -d /root/rshq-before-layout.XXXXXX)
echo "Backup $save"
files=(src/App.tsx src/pages/Auth.tsx src/pages/Reading.tsx src/seo/model.ts src/seo/seo.css scripts/build-seo.mjs scripts/build-nginx.mjs index.html vercel.json deployment/nginx-public-routes.conf)
cp -a --parents "${files[@]}" "$save"
cp -a "$conf" "$save/nginx.conf"
stage=$(mktemp -d .blog-update.XXXXXX)
cp -a "$bundle/dist" "$stage/new"
chmod -R a+rX "$stage/new"
rollback(){
  set +e
  cp -a "$save/nginx.conf" "$conf"
  for f in "${files[@]}"; do cp -a "$save/$f" "$f"; done
  if test -d "$stage/previous"; then
    if test -d dist; then mv dist "$stage/failed"; fi
    mv "$stage/previous" dist
  fi
  nginx -t && systemctl reload nginx
  echo "Update failed, check $save"
}
trap rollback ERR
for f in "${files[@]}"; do cp "$bundle/$f" "$f"; done
if grep -Eq 'return 410|if .*add_header X-Robots-Tag' "$conf"; then cp deployment/nginx-public-routes.conf "$conf"; fi
nginx -t
mv dist "$stage/previous"
mv "$stage/new" dist
systemctl reload nginx
check_page(){
  for n in {1..8}; do
    if curl -kfsS --max-time 6 --resolve rshqiq.com:443:127.0.0.1 "https://rshqiq.com/$1" -o "$save/test.html" && grep -Fq "$2" "$save/test.html"; then echo "OK /$1"; return 0; fi
    sleep 1
  done
  return 1
}
check_page ar/blog journal-grid
check_page ar/login 'https://rshqiq.com/ar/login'
check_page 'ar/login?next=%2F' 'https://rshqiq.com/ar/login'
check_page fr/blog journal-grid
check_page en/blog journal-grid
trap - ERR
echo "Previous build: $PWD/$stage/previous"
