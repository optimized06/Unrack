export type ExerciseMediaKind = 'bench-press' | 'bicep-curl' | 'squat'

export type ExerciseMediaDefinition = {
  exerciseId: string
  label: string
  kind: ExerciseMediaKind
  primaryMuscle: string
  status: 'complete' | 'pending'
  source: 'original-inline-svg'
}

export const exerciseMediaRegistry: Record<string, ExerciseMediaDefinition> = {
  'bench-press': { exerciseId: 'bench-press', label: 'Barbell Bench Press', kind: 'bench-press', primaryMuscle: 'Chest', status: 'complete', source: 'original-inline-svg' },
  'ez-bar-curl': { exerciseId: 'ez-bar-curl', label: 'EZ-Bar Curl', kind: 'bicep-curl', primaryMuscle: 'Biceps', status: 'complete', source: 'original-inline-svg' },
  'hammer-curl': { exerciseId: 'hammer-curl', label: 'Hammer Curl', kind: 'bicep-curl', primaryMuscle: 'Biceps', status: 'complete', source: 'original-inline-svg' },
  'squat': { exerciseId: 'squat', label: 'Barbell Squat', kind: 'squat', primaryMuscle: 'Quadriceps', status: 'complete', source: 'original-inline-svg' }
}

const aliases: Record<string, string> = { 'Barbell Bench Press': 'bench-press', 'Bench Press': 'bench-press', 'EZ-Bar Curl': 'ez-bar-curl', 'Hammer Curl': 'hammer-curl', 'Barbell Squat': 'squat', 'Back Squat': 'squat' }
export const exerciseMediaIdFor = (exerciseIdOrName: string) => exerciseMediaRegistry[exerciseIdOrName] ? exerciseIdOrName : aliases[exerciseIdOrName] ?? ''
export const completedExerciseMedia = Object.values(exerciseMediaRegistry).filter(item => item.status === 'complete').map(item => item.exerciseId)
