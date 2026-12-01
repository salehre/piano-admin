import tailwindcss from '@tailwindcss/vite'

// پنل ادمین پیانو: پروژه‌ی جدا از piano-web. SPA (بدون SSR) چون پشت ورود هست و چیزی برای ایندکس نداره.
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  ssr: false,
  css: ['@fontsource-variable/vazirmatn', '~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },

  runtimeConfig: {
    public: {
      // با NUXT_PUBLIC_API_BASE عوض می‌شه
      apiBase: 'http://localhost:9000',
      // با NUXT_PUBLIC_SITE_URL عوض می‌شه
      siteUrl: 'http://localhost:8087',
    },
  },

  app: {
    head: {
      title: 'Admin',
      meta: [
        { name: 'robots', content: 'noindex, nofollow' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#0c0a09' },
      ],
    },
  },
})
