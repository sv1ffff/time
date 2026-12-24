import { chromium } from 'playwright'
const b = await chromium.launch()
const variants = [
  { name: 'desktop-en', w: 1440, h: 900, scale: 2, lang: 'en', theme: 'dark' },
  { name: 'desktop-ar', w: 1440, h: 900, scale: 2, lang: 'ar', theme: 'light' },
  { name: 'mobile-en', w: 390, h: 844, scale: 3, lang: 'en', theme: 'dark' },
  { name: 'mobile-ar', w: 390, h: 844, scale: 3, lang: 'ar', theme: 'light' }
]
for (const v of variants) {
  const ctx = await b.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: v.scale, isMobile: v.w < 500, hasTouch: v.w < 500 })
  const p = await ctx.newPage()
  await p.goto('https://time-59h.pages.dev/', { waitUntil: 'domcontentloaded' })
  await p.waitForTimeout(1800)
  if (v.theme === 'light') await p.getByRole('button', { name: 'Light' }).click({ timeout: 1500 }).catch(() => {})
  if (v.lang === 'ar') await p.getByRole('button', { name: 'التبديل للعربية' }).click({ timeout: 1500 }).catch(() => {})
  await p.waitForTimeout(900)
  await p.screenshot({ path: `/downloads/time-${v.name}.png`, fullPage: v.w < 500 })
  console.log('saved', v.name)
  await ctx.close()
}
await b.close()
