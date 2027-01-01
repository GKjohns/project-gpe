// Renders public/og.jpg (1200×630) from the running landing page, so the share card uses the site's logo, type and figures.
// Needs the four papers of app/utils/newPapers.ts to be public on that server, and Chrome installed.
// Usage: node docs/20270101_logo/og_card.cjs <path to playwright-core> [http://localhost:3120]
const path = require('node:path')

const { chromium } = require(path.resolve(process.argv[2]))
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' })
  await page.goto(process.argv[3] ?? 'http://localhost:3120', { waitUntil: 'load' })
  await page.waitForTimeout(3000)
  await page.evaluate(() => {
    const logo = document.querySelector('header svg[viewBox="3 7 58 50"]').cloneNode(true)
    logo.setAttribute('style', 'height:46px;width:auto')
    const card = document.createElement('div')
    card.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 52px 0 64px'
    card.innerHTML = '<div style="height:502px;display:flex;flex-direction:column;justify-content:space-between"><p data-logo class="text-highlighted" style="display:flex;align-items:center;gap:16px;font-size:38px;font-weight:600;letter-spacing:-.025em;line-height:1">Proofmap</p><h1 class="font-hero text-highlighted" style="font-size:84px;font-weight:500;line-height:1.02;letter-spacing:-.025em">AI-written<br>math papers,<br>explained</h1><p class="text-muted" style="font-size:26px;line-height:1">proofmap.ink</p></div><div data-figures style="display:grid;grid-template-columns:repeat(2,262px);gap:16px"></div>'
    card.querySelector('[data-logo]').prepend(logo)
    // Moved, not copied: a canvas clone is blank.
    for (const canvas of document.querySelectorAll('[data-new-paper] canvas')) {
      const box = document.createElement('div')
      box.className = 'ring ring-default'
      box.style.cssText = 'height:243px;border-radius:14px;display:grid;place-items:center'
      box.append(canvas)
      card.querySelector('[data-figures]').append(box)
    }
    document.body.append(card)
    document.querySelectorAll('nuxt-devtools-frame, #nuxt-devtools-container').forEach(e => e.remove())
  })
  await page.waitForTimeout(1200)
  await page.screenshot({ path: path.join(__dirname, '../../public/og.jpg'), type: 'jpeg', quality: 90 })
  await browser.close()
})()
