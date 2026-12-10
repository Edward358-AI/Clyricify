// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: ['@vercel/analytics'],

  runtimeConfig: {
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    geminiApiFallback: process.env.GEMINI_API_FALLBACK || '',
    tursoDbUrl: process.env.TURSO_DATABASE_URL || '',
    tursoDbAuthToken: process.env.TURSO_AUTH_TOKEN || '',
  },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [
      tailwindcss(),
    ],
  },

  app: {
    head: {
      title: 'Clyricify — Chinese Lyrics with Pinyin & Translation',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Search Chinese songs and view lyrics with Pinyin romanization and English translations. Toggle between Simplified and Traditional characters instantly.' },
        { name: 'google-site-verification', content: 'dxPLFS1SJ3G3YyyIc5jD7Wn5Cu53dTKm4LCNB5qIiec' },
        { name: 'theme-color', content: '#141415' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      ],
    },
  },
})
