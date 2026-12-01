// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Eski Hugo adresleri → yeni adresler. Statik build'de her biri meta-refresh sayfası olarak üretilir,
// böylece Caddy'de ek ayar yapmadan da eski linkler çalışır (README'de 301 için Caddy örneği var).
const redirects = {
  '/pages/homelab': '/homelab/',
  '/pages/oyun-sunuculari': '/oyun-sunuculari/',
  '/pages/github-projelerim': '/projeler/',
  '/en/pages/homelab': '/en/homelab/',
  '/en/pages/oyun-sunuculari': '/en/game-servers/',
  '/en/pages/github-projelerim': '/en/projects/',
  // Eski Vite build'i main_site/car-detailing-guide/ altındaydı (aynı alan adı → kayıtlı cevaplar korunur)
  '/car-detailing-guide': '/araclar/detayli-temizlik/',
};

export default defineConfig({
  site: 'https://aozturk.site',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  redirects,
  integrations: [
    sitemap({
      // Uzak destek sayfası arama motorlarına kapalı; yönlendirme sayfaları da sitemap'e girmesin.
      filter: (page) => !['/rustdesk/', '/pages/', '/car-detailing-guide/'].some((p) => page.includes(p)),
      i18n: { defaultLocale: 'tr', locales: { tr: 'tr-TR', en: 'en-US' } },
    }),
  ],
});
