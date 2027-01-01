<script setup lang="ts">
const title = 'Proofmap'
const fullTitle = 'Proofmap · AI-written math papers, explained'
// Count-free on purpose: the catalog syncs from openai/math, so a number here goes stale. Keep it under ~160 characters.
const description = 'OpenAI\'s machine-written math papers, explained. Every theorem and lemma is put in plain English and linked to the typeset paper.'
// Crawlers need absolute URLs; appUrl is the public origin (NUXT_PUBLIC_APP_URL in prod).
// og.jpg is the 1200×630 share card (docs/20270101_logo/og_card.cjs renders it); JPEG because some unfurlers skip WebP.
const origin = useRuntimeConfig().public.appUrl.replace(/\/$/, '')
const route = useRoute()
// Path only, no trailing slash: `?view=` variants and `/x/` share one canonical, the URL the sitemap lists.
const pageUrl = computed(() => `${origin}${route.path.replace(/\/+$/, '') || '/'}`)
const ogImageAlt = 'Proofmap: AI-written math papers, explained. Beside it, four wire figures drawn for four of the papers.'

// Icons and manifest are rendered by docs/20270101_logo/icons.py. Nuxt already emits charset and viewport.
useHead({
  htmlAttrs: { lang: 'en' },
  link: [
    { rel: 'canonical', href: pageUrl },
    { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
    { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
    { rel: 'icon', type: 'image/png', href: '/favicon-96x96.png', sizes: '96x96' },
    { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
    { rel: 'manifest', href: '/site.webmanifest' }
  ],
  meta: [
    { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' },
    { name: 'theme-color', content: '#18181b', media: '(prefers-color-scheme: dark)' },
    { name: 'apple-mobile-web-app-title', content: title }
  ],
  script: [{
    key: 'ld-website',
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      'name': title,
      'url': `${origin}/`,
      description,
      'inLanguage': 'en',
      'publisher': { '@type': 'Organization', 'name': 'Monument Labs', 'url': 'https://www.monumentlabs.io' }
    })
  }]
})

// Pages override title/description and the og:/twitter: pairs; these are the site-wide fallbacks.
useSeoMeta({
  title,
  titleTemplate: t => t && t !== title ? `${t} · Proofmap` : fullTitle,
  description,
  ogSiteName: 'Proofmap',
  ogLocale: 'en_US',
  ogTitle: fullTitle,
  ogDescription: description,
  ogUrl: pageUrl,
  ogImage: `${origin}/og.jpg`,
  ogImageType: 'image/jpeg',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt,
  ogType: 'website',
  twitterCard: 'summary_large_image',
  twitterTitle: fullTitle,
  twitterDescription: description,
  twitterImage: `${origin}/og.jpg`,
  twitterImageAlt: ogImageAlt
})
</script>

<template>
  <UApp>
    <NuxtLoadingIndicator
      color="var(--ui-primary)"
      :height="2"
    />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
