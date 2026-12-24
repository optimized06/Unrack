// Run with Node 22.18+ to export the application's existing seed catalog.
import { readFile, writeFile } from 'node:fs/promises'
import { exerciseSeed } from '../src/data/exerciseSeed.ts'
import { localExerciseMedia } from '../src/data/localExerciseMedia.ts'

const dataset = process.env.EXERCISE_DATASET
  ? JSON.parse(await readFile(process.env.EXERCISE_DATASET, 'utf8')) : []
const normalize = value => value.toLowerCase().replace(/[^a-z0-9]/g, '')
const languages = ['en', 'es', 'it', 'tr', 'ru', 'zh', 'hi', 'pl', 'ko', 'fr']
const records = exerciseSeed.map(exercise => {
  const media = localExerciseMedia[exercise.id]
  // Only import translations when the source exercise name matches exactly.
  const source = dataset.find(item => normalize(item.name) === normalize(exercise.name))
  const translations = Object.fromEntries(languages.map(lang => [
    `instructions_${lang}`, source?.instructions?.[lang] ?? (lang === 'en' ? exercise.instructions.join(' ') : null),
  ]))
  return {
    id: exercise.id, name: exercise.name, category: exercise.category,
    body_part: exercise.primaryMuscle, equipment: exercise.equipment, ...translations,
    muscle_group: exercise.primaryMuscle, secondary_muscles: exercise.secondaryMuscles,
    target: exercise.primaryMuscle, image: media?.thumbnail ?? null, gif_url: media?.animation ?? null,
    created_at: null,
  }
})
await writeFile(new URL('./catalog.json', import.meta.url), JSON.stringify(records, null, 2) + '\n')
console.log(`Exported ${records.length} UNRACK exercises`)
