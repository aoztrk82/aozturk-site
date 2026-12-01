#!/usr/bin/env bash
# Siteyi derleyip sunucuya yükler. Git Bash'te çalışır (yerelde rsync gerekmez).
#
#   ./deploy.sh          → check + build + dry-run listesi + onay + yayın
#   ./deploy.sh --yes    → onay sormadan yayınla
#
# Akış: dist/ → tar ile sunucudaki staging klasörüne → sunucuda rsync ile main_site'a.
# main_site/tasarim/ başka bir projeye ait: rsync --delete onu hariç tutar, dokunmaz.
set -euo pipefail

cd "$(dirname "$0")"

# Sunucu bilgileri git'e girmeyen .deploy.env dosyasında (örnek: .deploy.env.example).
if [[ ! -f .deploy.env ]]; then
  echo "[HATA] .deploy.env yok. .deploy.env.example dosyasını kopyalayıp doldur." >&2
  exit 1
fi
# shellcheck source=/dev/null
source .deploy.env
: "${DEPLOY_HOST:?}" "${DEPLOY_STAGING:?}" "${DEPLOY_TARGET:?}"
HOST=$DEPLOY_HOST
STAGING=$DEPLOY_STAGING
TARGET=$DEPLOY_TARGET
EXCLUDES='--exclude=/tasarim/'

# rsync --delete kullanılıyor: RustDesk exe'si yoksa sunucudaki de silinir.
if ! ls public/rustdesk/rustdesk-host=*.exe >/dev/null 2>&1; then
  echo "[HATA] public/rustdesk/ içinde RustDesk exe dosyası yok. Deploy iptal." >&2
  exit 1
fi

npm run check
npm run build

echo "→ dist/ sunucudaki staging klasörüne yükleniyor"
ssh "$HOST" "rm -rf $STAGING && mkdir -p $STAGING"
tar -C dist -cf - . | ssh "$HOST" "tar -xf - -C $STAGING"

echo "→ Değişiklikler (dry-run):"
ssh "$HOST" "rsync -rlt --delete $EXCLUDES -n -i $STAGING/ $TARGET/"

if [[ "${1:-}" != "--yes" ]]; then
  read -r -p "Yayına alınsın mı? [e/H] " ans
  [[ "$ans" == "e" || "$ans" == "E" ]] || { echo "İptal edildi."; exit 1; }
fi

ssh "$HOST" "rsync -rlt --delete $EXCLUDES $STAGING/ $TARGET/"
echo "✓ Yayında: https://aozturk.site/"
