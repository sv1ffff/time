import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--host-resolver-rules=MAP time.saiff.cyou 104.21.66.68'] })
const variants = [
  { name: 'desktop-en', w: 1440, h: 900, scale: 2, lang: 'en', theme: 'dark' },
  { name: 'desktop-ar', w: 1440, h: 900, scale: 2, lang: 'ar', theme: 'light' },
  { name: 'mobile-en', w: 390, h: 844, scale: 3, lang: 'en', theme: 'dark' },
  { name: 'mobile-ar', w: 390, h: 844, scale: 3, lang: 'ar', theme: 'light' }
]
for (const v of variants) {
  const ctx = await b.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: v.scale, isMobile: v.w < 500, hasTouch: v.w < 500 })
  const p = await ctx.newPage()
  const bad = []
  p.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`) })
  await p.goto('https://time.saiff.cyou/', { waitUntil: 'networkidle' })
  await p.evaluate(() => document.fonts.ready)
  await p.waitForFunction(() => {
    const bg = getComputedStyle(document.body).backgroundColor
    return document.styleSheets.length > 0 && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent'
  }, { timeout: 10000 })
  if (v.theme === 'light') await p.getByRole('button', { name: 'Light' }).click({ timeout: 1500 }).catch(() => {})
  if (v.lang === 'ar') await p.getByRole('button', { name: 'التبديل للعربية' }).click({ timeout: 1500 }).catch(() => {})
  await p.waitForTimeout(1200)
  const state = await p.evaluate(() => ({
    bg: getComputedStyle(document.body).backgroundColor,
    font: getComputedStyle(document.body).fontFamily.split(',')[0],
    sheets: document.styleSheets.length
  }))
  await p.screenshot({ path: `/downloads/time2-${v.name}.png`, fullPage: v.w < 500 })
  console.log(v.name, JSON.stringify(state), 'failed:', bad.length ? bad.join(',') : 'none')
  await ctx.close()
}
await b.close()
