# aozturk-site

[aozturk.site](https://aozturk.site) için kişisel site. Daha önce ayrı duran üç proje burada birleşti:

| Eski proje | Yeni yeri |
|---|---|
| `hugo-cv-site` (Hugo + PaperMod) | `/`, `/cv/`, `/homelab/`, `/projeler/`, `/oyun-sunuculari/` ve `/en/...` karşılıkları |
| `car-detailing-guide` (Vite) | `/araclar/detayli-temizlik/` |
| `rustdesk` (tek HTML) | `/rustdesk/` (arama motorlarına kapalı, menüde yok, footer'da "Uzak destek") |

[Astro](https://astro.build) ile statik site olarak üretilir. Çıktı `dist/` klasöründedir ve Caddy aynı şekilde sunar.

## Komutlar

```bash
npm install
npm run dev       # http://localhost:4321
npm run check     # detaylı temizlik kural motorunun senaryo testleri
npm run build     # çıktı: dist/
npm run preview   # build çıktısını yerelde gör
./deploy.sh       # check + build + dry-run + onay + yayın (Git Bash)
```

## Yapı

```
src/
  content/pages/{tr,en}/   CV ve HomeLab metinleri (Markdown). İçerik değişikliği buradan.
  components/              Sayfa bileşenleri (CvPage, HomelabPage, ProjectsPage, ServersPage, HomePage…)
  pages/                   Adresler. TR kökte, EN /en/ altında. Sayfa dosyaları sadece bileşeni çağırır.
  lib/i18n.ts              Adres tablosu, menü, dil değiştirici ve ortak metinler. Yeni sayfa önce buraya.
  lib/detailing/           Rehberin kural motoru (engine/questions/products: orijinalle birebir) ve arayüzü (ui.js)
  styles/global.css        Tasarım sistemi: renk değişkenleri, açık/koyu tema, ortak bileşenler, Markdown stili
  styles/detailing.css     Rehberin stilleri, hepsi .cdg altında
  assets/images/           Build sırasında küçültülen görseller
public/
  downloads/884406.pdf     Tez (eski adresi korunuyor)
  rustdesk/*.exe           Hazır ayarlı RustDesk. Git'e girmez (26 MB), elle kopyalanır.
```

### Sık yapılacaklar

- **CV/HomeLab'i güncellemek:** `src/content/pages/tr/cv.md` ve `en/cv.md` dosyalarını düzenle.
- **Yeni proje kartı:** `src/components/ProjectsPage.astro` içindeki `projects` dizisine ekle.
- **Yeni oyun sunucusu:** `src/components/ServersPage.astro` içindeki `servers` dizisine ekle.
- **Rehbere soru eklemek:** `src/lib/detailing/questions.js` ve `engine.js` (car-detailing-guide README'sindeki mantık aynen geçerli), sonra `npm run check`.
- **Yeni sayfa:** `src/lib/i18n.ts` içindeki `ROUTES` ve `LABELS`'a ekle, `src/pages/` altına dosyasını aç.

## Yayınlama

`./deploy.sh` (Git Bash) şu adımları yapar. Sunucu bilgileri git'e girmeyen `.deploy.env` dosyasında durur (örnek: `.deploy.env.example`).
1. `npm run check` ve `npm run build` çalıştırır.
2. `dist/` klasörünü tar ile sunucudaki staging klasörüne yükler. Bu bilgisayarda rsync gerekmez.
3. Sunucuda `rsync --delete` ile Caddy'nin sunduğu `main_site/` klasörünü eşitler. Önce deneme listesini gösterip onay ister. `--yes` verilirse onay sormaz.

- **`main_site/tasarim/` başka bir projeye ait.** `--exclude=/tasarim/` ile korunuyor, script ona dokunmaz.
- RustDesk exe'si yerelde eksikse script deploy etmeden durur, çünkü `--delete` sunucudaki kopyayı da silerdi.

### Caddy

Sunucudaki Caddyfile'da `aozturk.site` bloğunda şunlar ayarlı (2026-12-01):
- Eski Hugo adresleri ve `/car-detailing-guide/` için 301 yönlendirme
- `/_astro/*` dosyaları için uzun süreli önbellek
- `handle_errors` ile `/404.html`
- `/rustdesk/` artık ayrı bir klasörden değil, `main_site/rustdesk/` içinden sunuluyor

Yeni bir yönlendirme eklersen hem `astro.config.mjs` içindeki `redirects`'e hem Caddyfile'a ekle. Caddyfile'ı düzenlerken sunucudaki `CLAUDE.md` uyarısına dikkat et: dosya yerinde yazılmalı (`cat yeni > caddy/Caddyfile`), sonra `validate` ve `reload` yapılmalı.

## Notlar

- Tema (açık/koyu) ve rehberdeki cevaplar tarayıcıda (`localStorage`) tutulur. Rehber eski sürümle aynı anahtarı (`cdg:v1`) kullanır.
- Sitemap: `/sitemap-index.xml` (robots.txt güncellendi). `/rustdesk/` sitemap'te yok ve `noindex`.
- Rehber genel bir rehberdir. Ürün etiketindeki talimatlar her zaman önceliklidir.
