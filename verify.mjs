import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--host-resolver-rules=MAP time.saiff.cyou 104.21.66.68'] })
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
const p = await ctx.newPage()
const failed = []
p.on('response', (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`) })
await p.goto('https://time.saiff.cyou/', { waitUntil: 'networkidle' })
await p.waitForTimeout(1500)
const css = await p.evaluate(() => {
  const sheets = Array.from(document.styleSheets).map((s) => s.href || 'inline')
  const h1 = document.querySelector('h1')
  return {
    sheets,
    bodyFont: getComputedStyle(document.body).fontFamily,
    bodyBg: getComputedStyle(document.body).backgroundColor,
    h1Size: h1 ? getComputedStyle(h1).fontSize : null
  }
})
console.log(JSON.stringify(css, null, 1))
console.log('failed requests:', failed.length ? failed : 'none')
await p.screenshot({ path: '/downloads/time-check-desktop-en.png' })
await b.close()
