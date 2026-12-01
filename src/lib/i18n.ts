// Tek kaynak: menü, dil değiştirici ve hreflang bu tablodan beslenir.
export type Lang = 'tr' | 'en';

export interface RouteDef {
  key: string;
  tr?: string;
  en?: string;
  nav?: boolean;
}

export const ROUTES: RouteDef[] = [
  { key: 'home', tr: '/', en: '/en/' },
  { key: 'cv', tr: '/cv/', en: '/en/cv/', nav: true },
  { key: 'homelab', tr: '/homelab/', en: '/en/homelab/', nav: true },
  { key: 'projects', tr: '/projeler/', en: '/en/projects/', nav: true },
  { key: 'servers', tr: '/oyun-sunuculari/', en: '/en/game-servers/', nav: true },
  { key: 'detailing', tr: '/araclar/detayli-temizlik/', nav: true },
  { key: 'rustdesk', tr: '/rustdesk/' },
  { key: '404', tr: '/404/' },
];

export const route = (key: string) => {
  const r = ROUTES.find((x) => x.key === key);
  if (!r) throw new Error(`Bilinmeyen sayfa: ${key}`);
  return r;
};

/** Sayfanın verilen dildeki adresi; yoksa o dilin ana sayfası. */
export const href = (key: string, lang: Lang) => route(key)[lang] ?? route('home')[lang]!;

export const LABELS: Record<string, Record<Lang, string>> = {
  home: { tr: 'Ana sayfa', en: 'Home' },
  cv: { tr: 'CV', en: 'CV' },
  homelab: { tr: 'HomeLab', en: 'HomeLab' },
  projects: { tr: 'Projeler', en: 'Projects' },
  servers: { tr: 'Oyun Sunucuları', en: 'Game Servers' },
  detailing: { tr: 'Detaylı Temizlik', en: 'Car Detailing (TR)' },
  rustdesk: { tr: 'Uzak Destek', en: 'Remote Support (TR)' },
};

export const UI = {
  tr: {
    skip: 'İçeriğe geç',
    menu: 'Menü',
    theme: 'Temayı değiştir',
    langSwitch: 'English',
    langSwitchShort: 'EN',
    footerNote: 'Kendi sunucumda, Caddy arkasında yayınlanıyor.',
    support: 'Uzak destek',
    trOnly: 'Bu sayfa yalnızca Türkçe.',
  },
  en: {
    skip: 'Skip to content',
    menu: 'Menu',
    theme: 'Toggle theme',
    langSwitch: 'Türkçe',
    langSwitchShort: 'TR',
    footerNote: 'Self-hosted on my own server, behind Caddy.',
    support: 'Remote support',
    trOnly: 'This page is Turkish only.',
  },
} as const;

export const SOCIALS = [
  { name: 'GitHub', url: 'https://github.com/aoztrk82', icon: 'github' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/aoztrk82/', icon: 'linkedin' },
  { name: 'X', url: 'https://x.com/aoztrk82', icon: 'x' },
  { name: 'Steam', url: 'https://s.team/p/nwr-fdqm', icon: 'steam' },
  { name: 'E-posta', url: 'mailto:aoztrk82@yahoo.com', icon: 'mail' },
] as const;
