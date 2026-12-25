export type HapticKind = 'selection' | 'confirmation' | 'success'
const KEY = 'unrack-haptics-enabled'
const patterns: Record<HapticKind, number | number[]> = { selection: 8, confirmation: [10, 30, 10], success: [18, 40, 28] }
export function hapticsEnabled() { return localStorage.getItem(KEY) !== '0' }
export function setHapticsEnabled(enabled: boolean) { localStorage.setItem(KEY, enabled ? '1' : '0') }
export function haptic(kind: HapticKind) { if (!hapticsEnabled() || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false; try { return navigator.vibrate(patterns[kind]) } catch { return false } }
