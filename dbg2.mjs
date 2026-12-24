import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await (await b.newContext()).newPage()
await p.goto('https://time-59h.pages.dev/', { waitUntil: 'networkidle' })
await p.waitForTimeout(2000)
const info = await p.evaluate(() => {
  const li = document.querySelector('li')
  if (!li) return 'no li'
  const cs = getComputedStyle(li)
  return { cls: li.className, opacity: cs.opacity, display: cs.display, transform: cs.transform, h: li.getBoundingClientRect().height }
})
console.log(JSON.stringify(info))
await b.close()
