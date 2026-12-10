// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

const SITE_URL = 'https://clyricify.vercel.app/'
const TITLE = 'Clyricify — Chinese Lyrics with Pinyin & Translation'
const DESCRIPTION = 'Search Chinese songs and view lyrics with Pinyin romanization and English translations. Toggle between Simplified and Traditional characters instantly.'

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
      htmlAttrs: { lang: 'en' },
      title: TITLE,
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: DESCRIPTION },
        { name: 'google-site-verification', content: 'dxPLFS1SJ3G3YyyIc5jD7Wn5Cu53dTKm4LCNB5qIiec' },
        { name: 'theme-color', content: '#141415' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'Clyricify' },
        { property: 'og:url', content: SITE_URL },
        { property: 'og:title', content: TITLE },
        { property: 'og:description', content: DESCRIPTION },
        { name: 'twitter:card', content: 'summary' },
        { name: 'twitter:title', content: TITLE },
        { name: 'twitter:description', content: DESCRIPTION },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'canonical', href: SITE_URL },
      ],
      script: [
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: 'Clyricify',
            url: SITE_URL,
            description: DESCRIPTION,
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'Any',
            inLanguage: ['en', 'zh'],
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          }),
        },
      ],
    },
  },
})
