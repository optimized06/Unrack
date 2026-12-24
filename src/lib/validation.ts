export type ValidationResult = { value?: number; error?: string }

const parse = (raw: string, min: number, max: number, label: string, integer = false): ValidationResult => {
  const value = raw.trim()
  if (!value || value.length > 8 || !/^(?:\d+)(?:\.\d+)?$/.test(value)) return { error: `${label} must be a valid number.` }
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || (integer && !Number.isInteger(parsed))) return { error: `${label} must be a valid number.` }
  if (parsed < min || parsed > max) return { error: `${label} must be between ${min} and ${max}.` }
  return { value: parsed }
}

export const validateWeightKg = (raw: string) => parse(raw, 0, 1000, 'Weight')
export const validateReps = (raw: string) => parse(raw, 1, 200, 'Reps', true)
export const validatePlannedSets = (raw: string) => parse(raw, 1, 30, 'Sets', true)
export const validateRestSeconds = (raw: string) => parse(raw, 0, 1800, 'Rest')
export const validateBodyweightKg = (raw: string) => parse(raw, 20, 500, 'Bodyweight')
export const validateHeightCm = (raw: string) => parse(raw, 50, 250, 'Height')
