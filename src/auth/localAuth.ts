import Dexie, { type Table } from 'dexie'
import { db, UnrackDatabase, selectLocalDatabase, type TrainingGoal, type Equipment } from '../data/db'
import { onboardingWeights } from '../lib/measurements'

export type Onboarding = {
  environment?: 'Gym' | 'Home' | 'Both'
  homeEquipment?: string[]
  avatar: string
  ageRange?: string
  age?: number
  height?: number
  heightUnit?: 'cm' | 'in'
  currentWeight?: number
  targetWeight?: number
  weightStorageUnit?: 'kg'
  goal: TrainingGoal
  experience: 'Beginner' | 'Intermediate' | 'Advanced'
  days: number[]
  equipment: Equipment[]
  duration: number
  trainingSplit?: 'No preference' | 'Full body' | 'Upper / Lower' | 'Push / Pull / Legs' | 'Body-part split'
  units: 'metric' | 'imperial'
  step: number
  completed: boolean
}
export type LocalProfile = { id: string; name: string; email: string; username?: string; isGuest?: boolean; onboarding: Onboarding; createdAt: number }
type Session = { id: string; profileId: string | null }
class AuthDatabase extends Dexie {
  profiles!: Table<LocalProfile, string>
  sessions!: Table<Session, string>
  constructor() {
    super('unrack-auth')
    this.version(1).stores({ profiles: 'id, email', sessions: 'id' })
  }
}
const directory = new AuthDatabase()
async function getGuestProfile(): Promise<LocalProfile> {
  const existing = (await directory.profiles.toArray()).find(p => p.isGuest)
  if (existing) return existing
  const guestDb = new UnrackDatabase()
  try {
    const pref = await guestDb.preferences.get('primary')
    const onboarding = defaultOnboarding()
    if (pref) {
      onboarding.goal = pref.fitnessGoal ?? onboarding.goal
      onboarding.experience = pref.experience ?? onboarding.experience
      onboarding.units = pref.units
      onboarding.currentWeight = pref.currentWeight
      onboarding.targetWeight = pref.targetWeight
      onboarding.weightStorageUnit = 'kg'
    }
    const guest: LocalProfile = { id: crypto.randomUUID(), name: pref?.displayName ?? 'Guest', email: '', isGuest: true, onboarding, createdAt: Date.now() }
    await directory.profiles.add(guest)
    return guest
  } finally { guestDb.close() }
}
const cookieName = 'unrack_local_session'
const readCookie = () => document.cookie.split('; ').find(part => part.startsWith(cookieName + '='))?.slice(cookieName.length + 1)
const writeCookie = (id: string) => {
  document.cookie = `${cookieName}=${id}; Path=/; Max-Age=31536000; SameSite=Strict${location.protocol === 'https:' ? '; Secure' : ''}`
}
const clearCookie = () => { document.cookie = `${cookieName}=; Path=/; Max-Age=0; SameSite=Strict${location.protocol === 'https:' ? '; Secure' : ''}` }
const notifySwitch = () => {
  try { localStorage.setItem('unrack-session-change', crypto.randomUUID()) } catch { /* Storage may be disabled. */ }
}
export const defaultOnboarding = (): Onboarding => ({
  avatar: '0', goal: 'Build muscle', experience: 'Beginner', days: [1, 3, 5],
  equipment: ['Bodyweight', 'Dumbbell'], duration: 45, units: 'metric', step: 0, completed: false,
})
export interface AuthProvider {
  restore(): Promise<LocalProfile | 'guest' | null>
  register(name: string, email: string, username?: string): Promise<LocalProfile>
  signIn(profileId: string | null): Promise<LocalProfile | 'guest'>
  logout(): Promise<void>
  profiles(): Promise<LocalProfile[]>
  save(profile: LocalProfile): Promise<void>
}
export class LocalAuthProvider implements AuthProvider {
  async restore() {
    const id = readCookie()
    const session = id ? await directory.sessions.get(id) : undefined
    if (!session) return null
    const profile = session.profileId ? await directory.profiles.get(session.profileId) : await getGuestProfile()
    if (!profile) return null
    selectLocalDatabase(profile.isGuest ? undefined : profile.id)
    return profile
  }
  async register(name: string, email: string, username = '') {
    name = name.trim(); email = email.trim().toLowerCase(); username = username.trim()
    if (!name || name.length > 80 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[a-zA-Z0-9_]{0,30}$/.test(username)) throw new Error('Enter a valid name, email and optional username (letters, numbers or underscores).')
    if (await directory.profiles.where('email').equals(email).first()) throw new Error('A local profile with this email already exists.')
    const profile: LocalProfile = { id: crypto.randomUUID(), name, email, username: username || undefined, onboarding: defaultOnboarding(), createdAt: Date.now() }
    await directory.profiles.add(profile)
    return profile
  }
  async signIn(profileId: string | null) {
    const profile = profileId ? await directory.profiles.get(profileId) : await getGuestProfile()
    if (!profile) throw new Error('Local profile not found.')
    const old = readCookie()
    const id = crypto.randomUUID()
    await directory.sessions.put({ id, profileId: profile.id })
    if (old) await directory.sessions.delete(old)
    writeCookie(id)
    notifySwitch()
    selectLocalDatabase(profile.isGuest ? undefined : profile.id)
    return profile
  }
  async logout() {
    const id = readCookie()
    if (id) await directory.sessions.delete(id)
    clearCookie()
    notifySwitch()
    selectLocalDatabase()
  }
  profiles() { return directory.profiles.toArray() }
  async save(profile: LocalProfile) { await directory.profiles.put(profile) }
}
export const auth: AuthProvider = new LocalAuthProvider()

// Copy missing guest records only on explicit request. Never delete the guest database.
export async function importGuestData(profileId: string) {
  const guest = new UnrackDatabase('unrack-local')
  const destination = new UnrackDatabase(`unrack-profile-${profileId}`)
  try {
    await Promise.all([guest.open(), destination.open()])
    const tables = ['exercises', 'routines', 'routineExercises', 'sessions', 'loggedSets', 'bodyweight', 'activeSessions', 'programs', 'plans', 'tickets'] as const
    const snapshots = await Promise.all(tables.map(name => guest.table(name).toArray()))
    await destination.transaction('rw', tables.map(name => destination.table(name)), async () => {
      for (let i = 0; i < tables.length; i++) {
        const table = destination.table(tables[i])
        const rows = snapshots[i]
        const keys = await table.bulkGet(rows.map(row => row.id))
        const missing = rows.filter((_, index) => !keys[index])
        if (missing.length) await table.bulkAdd(missing)
      }
    })
    const pref = await guest.preferences.get('primary')
    if (pref && !(await destination.preferences.get('primary'))) await destination.preferences.put(pref)
  } finally { guest.close(); destination.close() }
}

export async function applyOnboarding(profile: LocalProfile) {
  const { onboarding: o } = profile
  // Earlier onboarding versions stored the displayed unit directly.
  const weights = onboardingWeights(o)
  await db.preferences.put({
    id: 'primary', displayName: profile.name, username: profile.username, avatar: o.avatar,
    fitnessGoal: o.goal, experience: o.experience, weeklyTarget: o.days.length,
    currentWeight: weights.currentWeight, targetWeight: weights.targetWeight, units: o.units,
    createdAt: profile.createdAt, updatedAt: Date.now(),
  })
}
