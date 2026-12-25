import { useSyncExternalStore, type ReactNode } from 'react'
import { MotionConfig } from 'motion/react'

export type MotionPreference = 'system' | 'full' | 'reduced'
const key = 'unrack-motion'
const query = '(prefers-reduced-motion: reduce)'
const listeners = new Set<() => void>()
let initialized = false

export function getMotionPreference(): MotionPreference {
  try {
    const value = localStorage.getItem(key)
    return value === 'full' || value === 'reduced' ? value : 'system'
  } catch { return 'system' }
}
export function isReducedMotion() {
  const preference = getMotionPreference()
  return preference === 'reduced' || (preference === 'system' && matchMedia(query).matches)
}
function sync() {
  document.documentElement.dataset.motion = isReducedMotion() ? 'reduced' : 'full'
  listeners.forEach(listener => listener())
}
export function initializeMotion() {
  if (initialized) return
  initialized = true
  const media = matchMedia(query)
  if (typeof media.addEventListener === 'function') media.addEventListener('change', sync)
  else media.addListener(sync)
  window.addEventListener('storage', event => { if (event.key === key) sync() })
  sync()
}
export function setMotionPreference(value: MotionPreference) {
  try { localStorage.setItem(key, value) } catch { /* Storage may be unavailable. */ }
  sync()
}
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
export function useMotionPreference() {
  return useSyncExternalStore(subscribe, getMotionPreference, () => 'system' as const)
}
export function useAppReducedMotion() {
  return useSyncExternalStore(subscribe, isReducedMotion, () => true)
}
export function MotionPreferences({ children }: { children: ReactNode }) {
  const reduced = useAppReducedMotion()
  return <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>{children}</MotionConfig>
}
