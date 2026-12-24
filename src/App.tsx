import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { CITIES } from './cities'
import type { Lang, Theme } from './store-types'
import { fmtInt, pad, strings, type T } from './i18n'

const KEY = 'time.v1'
const WORK_START = 9
const WORK_END = 18

type Saved = { ids: string[]; lang: Lang; theme: Theme }

function loadSaved(): Saved {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Saved>
      return {
        ids: parsed.ids?.length ? parsed.ids : ['cairo', 'london', 'dubai', 'newyork'],
        lang: parsed.lang === 'ar' ? 'ar' : 'en',
        theme: parsed.theme === 'light' ? 'light' : 'dark'
      }
    }
  } catch {
    /* ignore */
  }
  return { ids: ['cairo', 'london', 'dubai', 'newyork'], lang: 'en', theme: 'dark' }
}

function cityParts(tz: string, at: Date) {
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(at)
  const [hourStr, minuteStr] = time.split(':')
  const hour = Number(hourStr) % 24
  const minute = Number(minuteStr)
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(at)
  const utcDay = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'UTC',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(at)
  const diff = Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${utcDay}T00:00:00Z`)) / 86400000)
  return { hour, minute, diff }
}

export default function App() {
  const saved = useMemo(loadSaved, [])
  const [ids, setIds] = useState<string[]>(saved.ids)
  const [lang, setLang] = useState<Lang>(saved.lang)
  const [theme, setTheme] = useState<Theme>(saved.theme)
  const [offset, setOffset] = useState(0)
  const [now, setNow] = useState(() => new Date())
  const [pick, setPick] = useState('')
  const listRef = useRef<HTMLUListElement>(null)
  const t: T = (k) => strings[lang][k] ?? k

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 20000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const el = document.documentElement
    el.dataset.theme = theme
    el.lang = lang
    el.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'light' ? '#F2F4EF' : '#101312')
  }, [theme, lang])

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ids, lang, theme }))
    } catch {
      /* ignore */
    }
  }, [ids, lang, theme])

  const reference = useMemo(() => new Date(now.getTime() + offset * 3600000), [now, offset])

  const rows = useMemo(
    () =>
      ids
        .map((id) => CITIES.find((c) => c.id === id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c))
        .map((city) => {
          const parts = cityParts(city.tz, reference)
          const working = parts.hour >= WORK_START && parts.hour < WORK_END
          return { city, ...parts, working }
        }),
    [ids, reference]
  )

  const inWork = rows.filter((r) => r.working).length

  const best = useMemo(() => {
    let bestHour = -1
    let bestCount = -1
    for (let h = 0; h < 24; h++) {
      const probe = new Date(reference)
      probe.setUTCHours(h, 0, 0, 0)
      const count = rows.filter((r) => {
        const p = cityParts(r.city.tz, probe)
        return p.hour >= WORK_START && p.hour < WORK_END
      }).length
      if (count > bestCount) {
        bestCount = count
        bestHour = h
      }
    }
    return { hour: bestHour, count: bestCount }
  }, [rows, reference])

  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.row-in', { y: 10, opacity: 0, duration: 0.45, ease: 'power2.out', stagger: 0.05 })
      const pulse = gsap.to('.cell-now', {
        opacity: 0.55,
        duration: 1.6,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        stagger: 0.08
      })
      return () => {
        pulse.kill()
      }
    })
    return () => mm.revert()
  }, [ids.length])

  const remove = (id: string) => setIds((cur) => cur.filter((x) => x !== id))

  const available = CITIES.filter((c) => !ids.includes(c.id))

  const clock = `${pad(reference.getUTCHours())}:${pad(reference.getUTCMinutes())}`

  return (
    <div className="min-h-full">
      <div className="mx-auto w-full max-w-[1040px] px-5 pb-14 pt-6 md:px-9 md:pt-9">
        <header className="flex items-center justify-between">
          <div className="flex items-baseline gap-2.5">
            <span className="clock text-[24px] md:text-[26px]">time</span>
            <span className="label hidden sm:block">{t('tagline')}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="tap rounded-md border px-2.5 py-1 text-[11px]"
              style={{ borderColor: 'var(--line)' }}
              aria-label={lang === 'en' ? 'التبديل للعربية' : 'Switch to English'}
            >
              {lang === 'en' ? 'ع' : 'EN'}
            </button>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="tap rounded-md border px-2.5 py-1 text-[11px]"
              style={{ borderColor: 'var(--line)' }}
              aria-label={theme === 'dark' ? t('light') : t('dark')}
            >
              {theme === 'dark' ? t('light') : t('dark')}
            </button>
          </div>
        </header>

        <section className="mt-10 md:mt-14">
          <h1 className="max-w-[22ch] text-[26px] font-medium leading-[1.15] tracking-[-0.02em] sm:text-[34px] md:text-[40px]">
            {t('headline')}
          </h1>
          <p className="mt-3 max-w-[52ch] text-[12.5px] leading-relaxed" style={{ color: 'var(--muted)' }}>
            {t('sub')}
          </p>
        </section>

        <section className="mt-8 rounded-xl border p-4 md:p-5" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label">{t('ref')}</p>
              <p className="clock mt-1 text-[40px] md:text-[52px]">{clock}</p>
              <p className="mt-1 text-[11px]" style={{ color: 'var(--muted)' }}>
                <span dir="ltr">UTC {offset >= 0 ? '+' : '−'}{pad(Math.abs(offset))}:00</span>
              </p>
            </div>
            <div className="min-w-[220px] flex-1">
              <div className="flex items-center justify-between">
                <span className="label">{t('shift')}</span>
                <button
                  onClick={() => setOffset(0)}
                  className="tap rounded-md border px-2 py-0.5 text-[10.5px]"
                  style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
                >
                  {t('now')}
                </button>
              </div>
              <input
                type="range"
                min={-12}
                max={12}
                step={1}
                value={offset}
                onChange={(e) => setOffset(Number(e.target.value))}
                className="mt-3 w-full"
                aria-label={t('shift')}
              />
              <div className="mt-1 flex justify-between text-[9.5px]" style={{ color: 'var(--muted)' }}>
                <span dir="ltr">−12</span>
                <span dir="ltr">0</span>
                <span dir="ltr">+12</span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-3 text-[11.5px]" style={{ borderColor: 'var(--line)' }}>
            <span>
              <span style={{ color: 'var(--amber)' }}>{fmtInt(lang, inWork)}</span> {t('of')} {fmtInt(lang, rows.length)}{' '}
              {t('working')}
            </span>
            <span style={{ color: 'var(--muted)' }}>
              {t('best')}: <span dir="ltr">{best.count > 0 ? `UTC ${pad(best.hour)}:00 · ${best.count}/${rows.length}` : t('best_none')}</span>
            </span>
          </div>
        </section>

        <section className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="label">{t('cities')}</h2>
            <span className="label hidden sm:block">{t('strip')}</span>
          </div>

          {rows.length === 0 ? (
            <p className="mt-4 text-[12.5px]" style={{ color: 'var(--muted)' }}>
              {t('empty')}
            </p>
          ) : (
            <ul ref={listRef} className="mt-3 space-y-1.5">
              {rows.map((row) => (
                <li
                  key={row.city.id}
                  className="row-in grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border px-3 py-2.5 md:grid-cols-[190px_minmax(0,1fr)_auto]"
                  style={{ borderColor: 'var(--line)', background: row.working ? 'var(--surface)' : 'transparent' }}
                >
                  <div className="flex min-w-0 items-baseline gap-2">
                    <span className="truncate text-[13px]">{lang === 'ar' ? row.city.ar : row.city.name}</span>
                    <span className="text-[9.5px]" style={{ color: 'var(--muted)' }}>
                      {row.city.code}
                    </span>
                  </div>

                  <div className="col-span-2 order-3 flex items-center gap-1 md:order-none md:col-span-1">
                    {Array.from({ length: 24 }).map((_, h) => {
                      const isNow = h === row.hour
                      const work = h >= WORK_START && h < WORK_END
                      return (
                        <span
                          key={h}
                          className={`cell flex-1 ${isNow ? 'cell-now' : ''}`}
                          style={{
                            background: isNow
                              ? 'var(--amber)'
                              : work
                                ? 'color-mix(in srgb, var(--mint) 38%, transparent)'
                                : 'var(--raised)'
                          }}
                          title={`${pad(h)}:00`}
                        />
                      )
                    })}
                  </div>

                  <div className="flex items-center justify-end gap-2 text-end">
                    <span className="clock text-[16px] md:text-[18px]">
                      {pad(row.hour)}:{pad(row.minute)}
                    </span>
                    {row.diff !== 0 && (
                      <span className="text-[9px]" style={{ color: 'var(--muted)' }}>
                        {row.diff > 0 ? '+1' : '−1'}
                      </span>
                    )}
                    <button
                      onClick={() => remove(row.city.id)}
                      className="tap rounded border px-1.5 py-0.5 text-[9.5px]"
                      style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
                      aria-label={`${t('remove')} ${row.city.name}`}
                    >
                      ×
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <select
              value={pick}
              onChange={(e) => setPick(e.target.value)}
              className="rounded-md border bg-transparent px-2.5 py-1.5 text-[12px] outline-none"
              style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
              aria-label={t('choose')}
            >
              <option value="">{t('choose')}</option>
              {available.map((c) => (
                <option key={c.id} value={c.id}>
                  {lang === 'ar' ? c.ar : c.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                if (!pick) return
                setIds((cur) => [...cur, pick])
                setPick('')
              }}
              className="tap rounded-md px-3 py-1.5 text-[11.5px] font-medium"
              style={{ background: 'var(--amber)', color: '#101312' }}
            >
              {t('add')}
            </button>
          </div>
        </section>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-[10px]" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}>
          <span>{t('note')}</span>
          <span>time · saiff.cyou</span>
        </footer>
      </div>
    </div>
  )
}
