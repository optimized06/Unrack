import type { Onboarding } from '../auth/localAuth'

export const MAX_BODYWEIGHT_KG = 400
export const MIN_HEIGHT_CM = 80
export const MAX_HEIGHT_CM = 250
export const validHeight = (cm?:number) => cm === undefined || (Number.isFinite(cm) && cm >= MIN_HEIGHT_CM && cm <= MAX_HEIGHT_CM)
export const validAge = (age?:number) => age !== undefined && Number.isInteger(age) && age >= 18 && age <= 120
export const heightToCm = (value:number, unit:'cm'|'in') => unit === 'in' ? value * 2.54 : value
export const feetInchesToCm = (feet:number, inches:number) => (feet * 12 + inches) * 2.54
export function splitHeight(cm?:number) {
  if (cm === undefined) return { feet:'', inches:'' }
  const total=Math.round(cm/2.54*100)/100
  return { feet:String(Math.floor(total/12)), inches:String(Math.round((total%12)*100)/100) }
}
export const displayHeight = (cm:number | undefined, unit:'cm'|'in') =>
  cm === undefined ? '' : Math.round((unit === 'in' ? cm / 2.54 : cm) * 100) / 100
export const ageRangeFor = (age:number) => age < 25 ? '18–24' : age < 35 ? '25–34' : age < 45 ? '35–44' : age < 55 ? '45–54' : '55+'
const KG_PER_LB = 0.45359237
export const toKg = (value:number, units:Onboarding['units']) => units === 'imperial' ? value * KG_PER_LB : value
export const fromKg = (value:number, units:Onboarding['units']) => units === 'imperial' ? value / KG_PER_LB : value
export const displayWeight = (value:number | undefined, units:Onboarding['units']) =>
  value === undefined ? '' : Math.round(fromKg(value, units) * 100) / 100
export const validBodyweight = (kg?:number) => kg === undefined || (Number.isFinite(kg) && kg >= 0 && kg <= MAX_BODYWEIGHT_KG)
export function onboardingWeights(o:Onboarding) {
  const normalize = (value?:number) => value === undefined ? undefined :
    o.weightStorageUnit === 'kg' || o.units === 'metric' ? value : toKg(value, 'imperial')
  return { currentWeight:normalize(o.currentWeight), targetWeight:normalize(o.targetWeight), weightStorageUnit:'kg' as const }
}
