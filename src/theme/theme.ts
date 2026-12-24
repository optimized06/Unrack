import { isReducedMotion } from '../motionPreference'
export type Appearance = 'dark' | 'light' | 'system'
const key = 'unrack-appearance'
const query = '(prefers-color-scheme: dark)'
const valid = (value: string | null): value is Appearance => value === 'dark' || value === 'light' || value === 'system'
export function getAppearance(): Appearance {
  try { const value = localStorage.getItem(key); return valid(value) ? value : 'dark' } catch { return 'dark' }
}
function apply(choice: Appearance) {
  const theme = choice === 'system' ? (matchMedia(query).matches ? 'dark' : 'light') : choice
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0C0C0C' : '#F5F5F0')
  document.querySelector<HTMLLinkElement>('link[rel="manifest"]')?.setAttribute('href', theme === 'light' ? '/manifest-light.webmanifest' : '/manifest.webmanifest')
}
export function initializeTheme() {
  apply(getAppearance())
  const media = matchMedia(query)
  const change = () => { if (getAppearance() === 'system') apply('system') }
  const storage = (event: StorageEvent) => { if (event.key === key) apply(getAppearance()) }
  media.addEventListener('change', change)
  window.addEventListener('storage', storage)
}
type Transition = { ready: Promise<void>; finished: Promise<void>; skipTransition(): void }
type TransitionDocument = Document & { startViewTransition?: (callback: () => void) => Transition }
let active: Transition | undefined
export function setAppearance(choice: Appearance, origin?: { x: number; y: number }, onChange?: () => void) {
  const update = () => {
    try { localStorage.setItem(key, choice) } catch { /* Storage may be disabled. */ }
    apply(choice)
    onChange?.()
  }
  if (!origin || isReducedMotion()) { update(); return }
  const { x, y } = origin
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const clipPath = [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`]
  const doc = document as TransitionDocument
  active?.skipTransition()
  if (doc.startViewTransition) {
    document.documentElement.classList.add('theme-transition')
    const transition = doc.startViewTransition(update)
    active = transition
    void transition.ready.then(() => {
      document.documentElement.animate({ clipPath }, { duration: 400, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', pseudoElement: '::view-transition-new(root)' })
    }).catch(() => {})
    void transition.finished.catch(() => {}).finally(() => {
      if (active === transition) { active = undefined; document.documentElement.classList.remove('theme-transition') }
    })
  } else {
    const overlay = document.createElement('div')
    overlay.className = 'theme-fallback'
    document.body.appendChild(overlay)
    update()
    overlay.style.background = getComputedStyle(document.documentElement).getPropertyValue('--color-ink')
    const animation = overlay.animate({ clipPath, opacity: [ .55, 0 ] }, { duration: 400, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' })
    void animation.finished.catch(() => {}).finally(() => overlay.remove())
  }
}
