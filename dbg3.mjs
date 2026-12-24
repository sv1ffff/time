import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await (await b.newContext()).newPage()
await p.goto('https://time-59h.pages.dev/', { waitUntil: 'domcontentloaded' })
await p.waitForTimeout(2500)
console.log('count li:', await p.locator('li').count())
console.log('count li.row-in:', await p.locator('li.row-in').count())
console.log('visible?:', await p.locator('li.row-in').first().isVisible())
await b.close()
