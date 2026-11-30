/*
  Избор на тема: „system“ (по системната настройка), „light“, „dark“ или „christmas“ (коледна).
  Изборът се пази в localStorage и слага data-theme на <html>; CSS-ът в styles.css прилага
  съответните токени. Обновява и meta[name=theme-color], за да съвпада лентата на браузъра с фона.

  Коледната тема този сезон:
  - по подразбиране е включена и се „побутва“ веднъж за всеки (включително хора със записан избор);
  - тогава запомняме предишния им избор, за да го върнем автоматично;
  - смени ли някой темата ръчно, помним го и не го побутваме пак;
  - на 30 януари сезонът свършва и темата сама се връща към предишната.
*/
import { ref } from 'vue'

const KEY = 'coffee-theme'
const FORCE_KEY = 'coffee-theme-xmas' // „<сезон>|<предишна тема>“ – че вече сме побутнали този сезон
const VALID = ['system', 'light', 'dark', 'christmas']
const SEASON_ID = '2026' // тази зима
const SEASON_END = new Date(2027, 0, 30) // 30 януари 2027 – дотогава е коледно (месецът е 0-базиран)
const darkQuery = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null

/** Текущият избор (реактивен) – споделя се между превключвателя и приложението. */
export const theme = ref('system')

function readStored() {
  try {
    const v = localStorage.getItem(KEY)
    return VALID.includes(v) ? v : 'system'
  } catch {
    return 'system'
  }
}

function seasonActive() {
  return Date.now() < SEASON_END.getTime()
}

/** Коя тема реално се вижда при даден избор (за цвета на лентата на браузъра). */
function resolvedBg(choice) {
  if (choice === 'christmas') return '#e7edea'
  if (choice === 'dark') return '#121619'
  if (choice === 'light') return '#eceeec'
  return darkQuery?.matches ? '#121619' : '#eceeec' // system
}

function apply(choice) {
  const root = document.documentElement
  if (choice === 'system') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', choice)

  let meta = document.querySelector('meta[name="theme-color"]:not([media])')
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute('name', 'theme-color')
    document.head.appendChild(meta)
  }
  meta.setAttribute('content', resolvedBg(choice))
}

/** Сменя темата по избор на потребителя и я запазва. */
export function setTheme(choice) {
  if (!VALID.includes(choice)) choice = 'system'
  theme.value = choice
  try { localStorage.setItem(KEY, choice) } catch { /* частен режим */ }
  apply(choice)
}

/** Прилага темата при стартиране, заедно със сезонната логика. */
export function initTheme() {
  let choice = readStored()
  try {
    const forced = localStorage.getItem(FORCE_KEY) || ''
    const [forcedSeason, forcedPrev] = forced.split('|')

    if (seasonActive()) {
      // Побутваме веднъж този сезон – дори хора със записан избор виждат коледната.
      if (forcedSeason !== SEASON_ID) {
        localStorage.setItem(FORCE_KEY, `${SEASON_ID}|${choice}`)
        choice = 'christmas'
        localStorage.setItem(KEY, choice)
      }
    } else if (forcedSeason === SEASON_ID) {
      // Сезонът свърши: ако още стои коледната от нашето побутване, връщаме предишната.
      if (choice === 'christmas') {
        choice = VALID.includes(forcedPrev) && forcedPrev !== 'christmas' ? forcedPrev : 'system'
        localStorage.setItem(KEY, choice)
      }
      localStorage.removeItem(FORCE_KEY)
    }
  } catch { /* localStorage недостъпен – просто ползваме записаното */ }

  theme.value = choice
  apply(choice)
  // при „системна“ – следвай смяната на системната тема на живо
  darkQuery?.addEventListener?.('change', () => { if (theme.value === 'system') apply('system') })
}
