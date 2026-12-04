// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@nuxt/content',
    '@nuxtjs/seo',
    '@vueuse/motion/nuxt'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  site: {
    url: 'https://arizmuajianisan.com',
    name: 'Ariz Muajianisan',
    description: 'Personal blog of Ariz Muajianisan — notes on software, self-hosting, DevOps, and the tools I use for my work.'
  },

  content: {
    build: {
      markdown: {
        highlight: {
          // Code panels are always dark (ink on concrete), in both colour modes.
          theme: {
            default: 'github-dark',
            dark: 'github-dark'
          }
        }
      }
    }
  },

  routeRules: {
    '/': { prerender: true }
  },

  compatibilityDate: '2025-01-15',

  nitro: {
    preset: 'cloudflare_module',
    prerender: {
      crawlLinks: true,
      routes: ['/', '/about', '/showcase', '/posts', '/rss.xml', '/sitemap.xml'],
      failOnError: false
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  // Self-hosted at build time by @nuxt/fonts (bundled with Nuxt UI).
  fonts: {
    families: [
      { name: 'Public Sans', provider: 'google', weights: [400, 500, 600, 700], styles: ['normal', 'italic'] },
      { name: 'Big Shoulders', provider: 'google', weights: [700, 800] },
      { name: 'Big Shoulders Stencil', provider: 'google', weights: [700] },
      { name: 'JetBrains Mono', provider: 'google', weights: [400, 500] },
      // Japanese greeting on the About page (Big Shoulders has no kana).
      { name: 'Noto Sans JP', provider: 'google', weights: [800] }
    ]
  },

  // Resolve icons entirely from the locally-installed @iconify-json packages so the
  // build/prerender never depends on api.iconify.design (also silences dev warnings).
  icon: {
    serverBundle: {
      collections: ['lucide', 'simple-icons']
    },
    clientBundle: {
      scan: true
    },
    fallbackToApi: false
  },

  // Static OG images only (default + per-post frontmatter). Runtime OG generation
  // does not run on Cloudflare Workers, so it is disabled.
  ogImage: {
    enabled: false
  }
})
