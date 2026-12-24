import { exerciseSeed } from './exerciseSeed'
import type { WorkoutProgram } from './db'

export const homeCategories = ['Zero Equipment', 'Dumbbell Only', 'Resistance Bands', 'Core & Abs', 'Conditioning & Cardio', 'Mobility & Recovery'] as const
export type HomeCategory = typeof homeCategories[number]
type HomeProgram = WorkoutProgram & { environment: 'Home'; homeCategory: HomeCategory; requirements: string[] }
const names = (ids: string[], reps = '8–12', rest = '60 sec') => ids.map(id => {
  const exercise = exerciseSeed.find(item => item.id === id)
  if (!exercise) throw new Error(`Unknown home exercise: ${id}`)
  return { name: exercise.name, sets: 3, reps, rest }
})
const bodyA = ['squat-bodyweight','push-up','glute-bridge','dead-bug','walking-lunge','plank']
const body = bodyA.map(id => id === 'squat-bodyweight' ? 'goblet-squat' : id)
// Use a true bodyweight lunge in place of loaded squats for equipment-free sessions.
body[0] = 'walking-lunge'
body[4] = 'mountain-climber'
const make = (id: string, name: string, category: HomeCategory, requirements: string[], days: string[][], duration: number, timed = false): HomeProgram => ({
  id: `home-${id}`, name, environment: 'Home', homeCategory: category, requirements,
  description: `${category} training at home. Adjust the exercises and rest to suit your space.`,
  experience: 'Beginner', daysPerWeek: days.length, durationMinutes: duration,
  goals: ['General fitness','Build muscle','Build strength','Lose weight'],
  days: days.map((ids, i) => ({ name: `Session ${String.fromCharCode(65 + i)}`, focus: category,
    exercises: names(ids, timed ? '30 sec' : '8–12', timed ? '30 sec' : '60 sec') })),
  createdAt: 0, updatedAt: 0,
})
const push = ['push-up','lateral-raise','overhead-tricep-extension','dumbbell-curl','plank']
const pull = ['single-arm-dumbbell-row','dumbbell-curl','hammer-curl','glute-bridge','dead-bug']
const legs = ['goblet-squat','dumbbell-romanian-deadlift','bulgarian-split-squat','walking-lunge','glute-bridge']
export const homePrograms: HomeProgram[] = [
  make('bands','Resistance Band Basics','Resistance Bands',['Resistance bands'], [
    ['band-squat','band-squat-row','band-shoulder-press','band-reverse-fly','band-biceps-curl'],
    ['band-squat','band-reverse-fly','band-biceps-curl','glute-bridge','dead-bug'],
    ['band-squat-row','band-shoulder-press','band-squat','band-biceps-curl','plank']], 30),
  make('beginner','Beginner Bodyweight','Zero Equipment', ['No equipment'], [body, body, body], 30),
  make('muscle','Home Muscle Builder','Dumbbell Only',['Dumbbells'], [push,pull,legs,push], 45),
  make('ppl','Dumbbell Push Pull Legs','Dumbbell Only',['Dumbbells'], [push,pull,legs], 40),
  make('strength','Full Body Strength','Dumbbell Only',['Dumbbells'], [
    ['goblet-squat','push-up','single-arm-dumbbell-row','dumbbell-romanian-deadlift','dead-bug'],
    ['walking-lunge','lateral-raise','single-arm-dumbbell-row','glute-bridge','plank'],
    ['goblet-squat','push-up','dumbbell-curl','dumbbell-romanian-deadlift','dead-bug']], 40),
  make('core','Core & Conditioning','Core & Abs',['No equipment'], [
    ['dead-bug','plank','mountain-climber','glute-bridge','worlds-greatest-stretch'],
    ['plank','dead-bug','walking-lunge','mountain-climber','glute-bridge'],
    ['mountain-climber','dead-bug','plank','push-up','worlds-greatest-stretch']], 25, true),
  make('mobility','Mobility & Recovery','Mobility & Recovery',['No equipment'], [
    ['worlds-greatest-stretch','glute-bridge','dead-bug']], 10, true),
]
export const homeProgram = (p?: WorkoutProgram): p is HomeProgram => Boolean(p?.id.startsWith('home-'))
export const availableAtHome = (p: HomeProgram, equipment: string[]) =>
  p.requirements.every(item => item === 'No equipment' || equipment.includes(item))
