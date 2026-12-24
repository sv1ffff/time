export type Lang = 'en' | 'ar'
export type Theme = 'light' | 'dark'

type Dict = Record<string, string>

const en: Dict = {
  tagline: 'same moment, every city',
  headline: 'Find the hour that works for everyone.',
  sub: 'Each row is one city’s day. Drag the ruler and watch who drops out of working hours.',
  ref: 'Reference time',
  now: 'Now',
  shift: 'Shift',
  working: 'in working hours',
  of: 'of',
  cities: 'cities',
  add: 'Add city',
  choose: 'Choose a city',
  strip: '00 → 23 local',
  next_day: 'next day',
  prev_day: 'previous day',
  note: 'Computed in your browser from the device clock. Nothing is sent anywhere.',
  theme: 'Theme',
  light: 'Light',
  dark: 'Dark',
  empty: 'No cities yet. Add one to start.',
  best: 'Best hour',
  best_none: 'No hour has everyone at work',
  all_in: 'everyone at work',
  remove: 'Remove',
  local: 'local',
  today: 'today'
}

const ar: Dict = {
  tagline: 'نفس اللحظة في كل مدينة',
  headline: 'لاقي الساعة اللي تناسب الكل.',
  sub: 'كل سطر يوم مدينة. حرّك المسطرة وشوف مين خرج من ساعات الشغل.',
  ref: 'وقت المرجع',
  now: 'الآن',
  shift: 'إزاحة',
  working: 'في ساعات الشغل',
  of: 'من',
  cities: 'مدن',
  add: 'ضيف مدينة',
  choose: 'اختار مدينة',
  strip: '00 → 23 بالتوقيت المحلي',
  next_day: 'اليوم اللي بعده',
  prev_day: 'اليوم اللي قبله',
  note: 'بيتحسب في المتصفح من ساعة الجهاز. مفيش أي حاجة بتتبعت.',
  theme: 'الوضع',
  light: 'فاتح',
  dark: 'غامق',
  empty: 'مفيش مدن. ضيف واحدة تبدأ.',
  best: 'أحسن ساعة',
  best_none: 'مفيش ساعة الكل فيها في الشغل',
  all_in: 'الكل في الشغل',
  remove: 'شيل',
  local: 'محلي',
  today: 'النهارده'
}

export const strings: Record<Lang, Dict> = { en, ar }
export type T = (key: string) => string
export const fmtInt = (_lang: Lang, n: number) => new Intl.NumberFormat('en-US').format(n)
export const pad = (n: number) => String(n).padStart(2, '0')
