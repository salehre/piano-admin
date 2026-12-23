import tailwindcss from '@tailwindcss/vite'

// پنل ادمین پیانو: پروژه‌ی جدا از piano-web. SPA (بدون SSR) چون پشت ورود هست و چیزی برای ایندکس نداره.
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  ssr: false,
  css: ['@fontsource-variable/vazirmatn', '~/assets/css/main.css'],
  modules: ['@nuxtjs/i18n', '@vite-pwa/nuxt'],
  vite: {
    plugins: [tailwindcss()],
  },

  i18n: {
    defaultLocale: 'fa',
    strategy: 'no_prefix',
    langDir: 'locales',
    locales: [
      { code: 'fa', language: 'fa-IR', file: 'fa.json' },
      { code: 'en', language: 'en-US', file: 'en.json' },
      { code: 'ar', language: 'ar', file: 'ar.json' },
      { code: 'tr', language: 'tr-TR', file: 'tr.json' },
    ],
    vueI18n: './i18n.config.ts',
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'admin-locale',
      redirectOn: 'all',
      alwaysRedirect: false,
    },
  },

  runtimeConfig: {
    public: {
      // با NUXT_PUBLIC_API_BASE عوض می‌شه
      apiBase: 'http://localhost:9000',
      // با NUXT_PUBLIC_SITE_URL عوض می‌شه
      siteUrl: 'http://localhost:8087',
    },
  },

  // PWA: قابل نصب شدن + کش فایل‌های ثابت. API عمداً کش نمی‌شه (پنل ادمین باید همیشه داده‌ی زنده نشون بده).
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Piano Admin',
      short_name: 'Piano Admin',
      description: 'Piano admin panel',
      lang: 'fa',
      dir: 'rtl',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      orientation: 'any',
      background_color: '#170701',
      theme_color: '#170701',
      icons: [
        { src: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icons/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icons/maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,svg,png,ico,woff,woff2}'],
      navigateFallback: '/',
      // درخواست‌های API و آپلودها هیچ‌وقت از کش سرو نشن
      navigateFallbackDenylist: [/^\/api\//, /^\/uploads\//],
      cleanupOutdatedCaches: true,
    },
    client: { installPrompt: true },
    devOptions: { enabled: false, type: 'module' },
  },

  app: {
    head: {
      title: 'Admin',
      meta: [
        { name: 'robots', content: 'noindex, nofollow' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#170701' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
        { name: 'apple-mobile-web-app-title', content: 'Piano Admin' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' },
      ],
    },
  },
})
