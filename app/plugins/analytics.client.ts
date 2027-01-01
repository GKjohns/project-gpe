import type { BeforeSendEvent } from '@vercel/analytics/nuxt/runtime'

// The @vercel/analytics module takes no options, so its `beforeSend` hook goes through Vercel's documented `va` queue,
// which exists before the module starts on nuxtReady. The script sends the full URL, and the module reports every
// router change, so: no query or hash (`?ask=` is a reader's question), one view per page (not per `?view=` toggle),
// and nothing from the operator's pages.
export default defineNuxtPlugin(() => {
  let last = ''
  window.va ??= (...params) => {
    (window.vaq ??= []).push(params)
  }
  window.va('beforeSend', (event: BeforeSendEvent) => {
    const { origin, pathname } = new URL(event.url)
    if (/^\/(admin|login)(\/|$)/.test(pathname)) {
      return null
    }
    if (event.type === 'pageview') {
      if (pathname === last) {
        return null
      }
      last = pathname
    }
    return { ...event, url: origin + pathname }
  })
})
