import { db, type LoggedSet, type RepTicket, type TicketCategory, type WorkoutSession } from './db'

export const ticketCategories: Array<{ id: TicketCategory; title: string; condition: string }> = [
  { id: 'grind', title: 'The Grind', condition: 'Complete a workout' },
  { id: 'heavy-hitter', title: 'Heavy Hitter', condition: 'Beat your previous session volume' },
  { id: 'limit-breaker', title: 'Limit Breaker', condition: 'Beat a previous working weight' },
  { id: 'locked-in', title: 'Locked In', condition: 'Train in three consecutive weeks' },
  { id: 'against-the-odds', title: 'Rested & Ready', condition: 'Complete a workout after a full rest day' },
  { id: 'built-different', title: 'Built Different', condition: 'Complete 25 workouts' },
]

const volumeOf = (sets: LoggedSet[]) => sets.filter(set => set.completed && Number.isFinite(set.weight) && Number.isFinite(set.reps)).reduce((sum, set) => sum + Math.max(0, set.weight ?? 0) * Math.max(0, set.reps ?? 0), 0)
const weekStart = (timestamp: number) => { const date = new Date(timestamp); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - (date.getDay() + 6) % 7); return date.getTime() }

export async function awardRepTicket(sessionId: string): Promise<RepTicket | null> {
  return db.transaction('rw', db.tickets, db.sessions, db.loggedSets, db.routines, async () => {
    const existing = await db.tickets.get(sessionId)
    if (existing) return existing
    const session = await db.sessions.get(sessionId)
    if (!session?.completedAt) return null
    const completed = (await db.sessions.where('completedAt').below(session.completedAt).toArray()).filter(item => item.completedAt).sort((a, b) => b.completedAt! - a.completedAt!)
    const allSets = await db.loggedSets.toArray()
    const sets = allSets.filter(set => set.sessionId === sessionId && set.completed)
    const priorIds = new Set(completed.map(item => item.id))
    const priorSets = allSets.filter(set => priorIds.has(set.sessionId) && set.completed)
    const volume = volumeOf(sets)
    const previous = completed[0]
    const previousVolume = previous ? volumeOf(priorSets.filter(set => set.sessionId === previous.id)) : 0
    const bestPrior = new Map<string, number>()
    for (const set of priorSets) if (Number.isFinite(set.weight) && (set.weight ?? 0) > 0) bestPrior.set(set.exerciseId, Math.max(bestPrior.get(set.exerciseId) ?? 0, set.weight!))
    const record = sets.find(set => (set.weight ?? 0) > 0 && (bestPrior.get(set.exerciseId) ?? 0) > 0 && set.weight! > (bestPrior.get(set.exerciseId) ?? 0))
    const weeks = new Set(completed.map(item => weekStart(item.completedAt!)))
    const thisWeek = weekStart(session.completedAt)
    const lockedIn = weeks.has(thisWeek - 7 * 86400000) && weeks.has(thisWeek - 14 * 86400000)
    const previousDay = previous ? new Date(previous.completedAt!) : null
    const currentDay = new Date(session.completedAt)
    const dayBefore = new Date(currentDay)
    dayBefore.setDate(dayBefore.getDate() - 1)
    dayBefore.setHours(0, 0, 0, 0)
    const restDay = Boolean(previousDay && previousDay.getTime() < dayBefore.getTime())
    const recoveryDiscovered = await db.tickets.where('category').equals('against-the-odds').count()
    const category: TicketCategory = completed.length + 1 >= 25 && (completed.length + 1) % 25 === 0 ? 'built-different' : record ? 'limit-breaker' : lockedIn ? 'locked-in' : restDay && !recoveryDiscovered ? 'against-the-odds' : previousVolume > 0 && volume > previousVolume ? 'heavy-hitter' : 'grind'
    const reps = sets.reduce((sum, set) => sum + Math.max(0, set.reps ?? 0), 0)
    const messages: Record<TicketCategory, [string, string][]> = {
      grind: [['The work is in the reps.', `${sets.length} completed sets and ${reps} reps. Another session earned.`], ['A session worth keeping.', `You finished ${sets.length} sets today. Keep the record, take the rest you need.`], ['Done, and counted.', `${reps} recorded reps across ${sets.length} completed sets.`]],
      'heavy-hitter': [['More moved than last time.', `${Math.round(volume).toLocaleString()} kg today versus ${Math.round(previousVolume).toLocaleString()} kg in your previous session.`], ['The load added up.', `${Math.round(volume).toLocaleString()} kg of recorded volume, above your previous session's ${Math.round(previousVolume).toLocaleString()} kg.`]],
      'limit-breaker': [['A new mark on the board.', `${record?.weight ?? 0} kg beat a previous working weight for this exercise.`], ['A stronger working set.', `${record?.weight ?? 0} kg is above your earlier recorded best for this exercise.`]],
      'locked-in': [['A rhythm worth keeping.', 'You completed a workout in three consecutive calendar weeks. Rest days count as part of training.']],
      'against-the-odds': [['Recovery counts.', 'You completed a session after at least one full day without a logged workout.']],
      'built-different': [['Twenty-five sessions earned.', `This is completed workout number ${completed.length + 1}. Every one has its own story.`]],
    }
    const routine = session.routineId ? await db.routines.get(session.routineId) : undefined
    const serial = `UR-${new Date(session.completedAt).getFullYear()}-${sessionId.replace(/[^a-z0-9]/gi, '').slice(0, 8).toUpperCase()}`
    const variants = messages[category]
    const variant = variants[Array.from(sessionId).reduce((sum, char) => sum + char.charCodeAt(0), 0) % variants.length]
    const ticket: RepTicket = { id: sessionId, sessionId, serial, category, workoutName: routine?.name ?? 'Training session', workoutDate: session.completedAt, createdAt: Date.now(), volume, sets: sets.length, reps, message: variant[0], detail: variant[1] }
    await db.tickets.add(ticket)
    return ticket
  })
}

export async function backfillRepTickets() {
  const sessions: WorkoutSession[] = (await db.sessions.toArray()).filter(item => item.completedAt).sort((a, b) => a.completedAt! - b.completedAt!)
  for (const session of sessions) await awardRepTicket(session.id)
  return db.tickets.orderBy('workoutDate').reverse().toArray()
}

export async function revealRepTicket(id: string) {
  const ticket = await db.tickets.get(id)
  if (!ticket) return null
  if (!ticket.revealedAt) await db.tickets.update(id, { revealedAt: Date.now() })
  return db.tickets.get(id)
}
