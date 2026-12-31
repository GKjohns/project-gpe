// Renders public/og.jpg (1200×630) from the running landing page, so the share card is the page's own figure and type.
// Usage: node og_card.cjs <path to playwright-core> [http://localhost:3120]
const path = require('node:path')

const { chromium } = require(process.argv[2])
;(async () => {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' })
  await page.goto(process.argv[3] ?? 'http://localhost:3120', { waitUntil: 'load' })
  await page.waitForTimeout(2500)
  await page.evaluate(() => {
    const svg = document.querySelector('figure svg').cloneNode(true)
    svg.setAttribute('style', 'width:510px;height:510px;flex:none')
    const card = document.createElement('div')
    card.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 60px 0 64px'
    card.innerHTML = '<div style="height:510px;display:flex;flex-direction:column;justify-content:space-between"><p class="font-wordmark text-highlighted" style="font-size:36px;line-height:1">Proofmap</p><div><p class="font-serif text-highlighted" style="font-size:94px;line-height:1;letter-spacing:-.025em">Follow<br>the proof.</p><p class="text-toned" style="margin-top:28px;font-size:27px;line-height:1.4">OpenAI’s math papers,<br>taken apart step by step.</p></div><p class="text-toned" style="font-size:22px;line-height:1">proofmap.ink</p></div>'
    card.append(svg)
    document.body.replaceChildren(card)
    document.querySelectorAll('nuxt-devtools-frame, #nuxt-devtools-container').forEach(e => e.remove())
  })
  await page.screenshot({ path: path.join(__dirname, '../../public/og.jpg'), type: 'jpeg', quality: 88 })
  await browser.close()
})()
