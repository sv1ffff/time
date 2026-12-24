import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await (await b.newContext()).newPage()
const logs = []
p.on('pageerror', (e) => logs.push('PAGEERROR: ' + e.message))
p.on('console', (m) => { if (m.type() === 'error') logs.push('CONSOLE: ' + m.text()) })
const res = await p.goto('https://time-59h.pages.dev/', { waitUntil: 'networkidle' })
console.log('status', res.status())
await p.waitForTimeout(1500)
console.log(logs.join('\n') || 'no errors')
console.log('BODY:', (await p.locator('body').innerText()).slice(0, 400).replace(/\n+/g, ' | '))
await b.close()
