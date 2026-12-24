import type { LoggedSet, WorkoutSession } from './db'

export type ExerciseSessionHistory = { sessionId: string; completedAt: number; sets: LoggedSet[]; reps: number }

export function latestCompletedExerciseSessions(sessions: WorkoutSession[], loggedSets: LoggedSet[]) {
  const completed = new Map(sessions.filter(session => session.completedAt).map(session => [session.id, session.completedAt!]))
  const result = new Map<string, ExerciseSessionHistory>()
  for (const set of loggedSets) {
    const completedAt = completed.get(set.sessionId)
    if (!set.completed || !completedAt) continue
    const current = result.get(set.exerciseId)
    if (!current || completedAt > current.completedAt) {
      result.set(set.exerciseId, { sessionId:set.sessionId, completedAt, sets:[set], reps:set.reps ?? 0 })
    } else if (current.sessionId === set.sessionId) {
      current.sets.push(set)
      current.reps += set.reps ?? 0
    }
  }
  for (const history of result.values()) history.sets.sort((a, b) => a.setNumber - b.setNumber || a.createdAt - b.createdAt)
  return result
}
