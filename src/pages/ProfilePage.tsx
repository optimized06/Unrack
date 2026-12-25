/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { WorkspaceStatus } from '../auth/WorkspaceStatus'
import { auth } from '../auth/localAuth'
import { AthleteAvatar as Avatar, avatarColors } from '../components/AthleteAvatar'
import { AnimatePresence, motion } from 'motion/react'
import { Moon, Settings, Sun } from 'lucide-react'
import { AppNavigation } from '../components/AppNavigation'
import { db, type TrainingGoal, type UserPreference, type RepTicket } from '../data/db'
import { AchievementArtwork, achievementRegistry } from '../data/achievementRegistry'
import { RepTicketCard } from '../components/RepTicketCard'
import { backfillRepTickets, ticketCategories } from '../data/repTickets'
import { getAppearance, setAppearance, type Appearance } from '../theme/theme'

const goals: TrainingGoal[] = ['Build muscle','Gain weight','Lose weight','Build strength','General fitness']


export function ProfilePage() {
  const logOut = async () => { await auth.logout(); window.location.assign('/auth') }
  const [profile, setProfile] = useState<UserPreference | null>(null)
  const [tickets, setTickets] = useState<RepTicket[]>([])
  const [planName, setPlanName] = useState('No program selected')
  const [workouts, setWorkouts] = useState(0)
  const [volume, setVolume] = useState(0)
  const [duration, setDuration] = useState(0)
  const [personalRecords, setPersonalRecords] = useState(0)
  const [editOpen, setEditOpen] = useState(false)
  const [avatarOpen, setAvatarOpen] = useState(false)
  const [form, setForm] = useState<Partial<UserPreference>>({})
  const [appearance, setChoice] = useState(getAppearance)
  const selectAppearance = (choice: Appearance, element: HTMLButtonElement) => {
    const rect = element.getBoundingClientRect()
    setAppearance(choice, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, () => setChoice(choice))
  }

  const load = async () => {
    const now = Date.now()
    let preference = await db.preferences.get('primary')
    if (!preference) {
      preference = { id:'primary', displayName:'Jayesh', username:'@jayesh', units:'metric', fitnessGoal:'Build muscle', experience:'Beginner', weeklyTarget:3, currentWeight:72, targetWeight:78, avatar:'0', createdAt:now, updatedAt:now }
      await db.preferences.put(preference)
    }
    setProfile(preference)
    setForm(preference)
    setTickets(await backfillRepTickets())
    const [plan, sessions, sets, exercises] = await Promise.all([db.plans.get('selected'),db.sessions.toArray(),db.loggedSets.toArray(),db.exercises.toArray()])
    if (plan) {
      const program = await db.programs.get(plan.programId)
      setPlanName(program?.name ?? 'No program selected')
    }
    const completedSessions = sessions.filter(item => item.completedAt)
    setWorkouts(completedSessions.length)
    setDuration(completedSessions.reduce((total,item) => total + (item.completedAt! - item.startedAt),0))
    const exerciseMap = new Map(exercises.map(item => [item.id,item]))
    const totalVolume = sets.filter(set => set.completed).reduce((total,set) => { const exercise = exerciseMap.get(set.exerciseId); return total + (exercise?.trackingType === 'weight-reps' ? (set.weight ?? 0)*(set.reps ?? 0) : 0) },0)
    setVolume(totalVolume)
    const recordIds = new Set<string>()
    for (const exercise of exercises) {
      const exerciseSets = sets.filter(set => set.completed && set.exerciseId === exercise.id && typeof set.weight === 'number')
      if (exerciseSets.length) recordIds.add(exercise.id)
    }
    setPersonalRecords(recordIds.size)
  }

  useEffect(() => { void load() }, [])

  const saveProfile = async () => {
    if (!profile) return
    const next = { ...profile, ...form, updatedAt: Date.now() }
    await db.preferences.put(next)
    if (form.fitnessGoal) await db.plans.update('selected',{ goal:form.fitnessGoal, updatedAt:Date.now() })
    setProfile(next)
    setEditOpen(false)
  }

  const uploadAvatar = (file?: File) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = async () => { const customAvatar = String(reader.result); setForm(previous => ({ ...previous, customAvatar, avatar: undefined })); setProfile(previous => previous ? { ...previous, customAvatar, avatar: undefined } : previous); await db.preferences.update('primary',{ customAvatar, avatar:undefined, updatedAt:Date.now() }) }
    reader.readAsDataURL(file)
  }

  const avatarIndex = Number(profile?.avatar ?? 0)
  const achievements = achievementRegistry.map(item => ({ ...item, unlocked:item.unlocked({ workouts, volume, records:personalRecords, tickets:tickets.length, categories:new Set(tickets.map(item => item.category)).size }) }))
  // Profile showcases each design once. The full archive retains every session ticket.
  const featuredTickets = ticketCategories.flatMap(category => {
    const ticket = tickets.find(item => item.category === category.id && item.revealedAt)
      ?? tickets.find(item => item.category === category.id)
    return ticket ? [ticket] : []
  })

  return <div className="app-page"><header className="app-header"><span className="app-wordmark">UNRACK</span><span className="app-date">PROFILE / 05</span><div className="profile-header-tools"><button className="profile-header-icon" aria-label="Open settings" title="Settings" onClick={() => window.location.assign("/profile/settings")}><Settings size={18} /></button><button className="profile-header-icon" aria-label={appearance === "dark" ? "Switch to light mode" : "Switch to dark mode"} title={appearance === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={event => selectAppearance(appearance === "dark" ? "light" : "dark", event.currentTarget)}><AnimatePresence mode="wait" initial={false}><motion.span key={appearance} initial={{ opacity: 0, rotate: appearance === "dark" ? -90 : 90, scale: .7 }} animate={{ opacity: 1, rotate: 0, scale: 1 }} exit={{ opacity: 0, rotate: appearance === "dark" ? 90 : -90, scale: .7 }} transition={{ duration: .24, ease: "easeOut" }}><>{appearance === "dark" ? <Sun size={18} /> : <Moon size={18} />}</></motion.span></AnimatePresence></button></div></header><main className="profile-content"><section className="profile-hero"><button className="profile-avatar-button" aria-label="Choose avatar" onClick={() => window.location.assign('/avatars')}><Avatar index={avatarIndex} custom={profile?.customAvatar} /><span>EDIT</span></button><div><p className="eyebrow">ATHLETE PROFILE</p><WorkspaceStatus /><h1>{profile?.displayName ?? 'Athlete'}<br /><em>{profile?.username ?? '@athlete'}</em></h1><button className="profile-edit-button" onClick={() => { setForm(profile ?? {}); setEditOpen(true) }}>Edit profile</button></div></section><section className="profile-grid"><div className="profile-panel"><p className="eyebrow">TRAINING</p><dl><div><dt>Fitness goal</dt><dd>{profile?.fitnessGoal ?? 'Not set'}</dd></div><div><dt>Selected program</dt><dd>{planName}</dd></div><div><dt>Experience</dt><dd>{profile?.experience ?? 'Beginner'}</dd></div><div><dt>Weekly target</dt><dd>{profile?.weeklyTarget ?? 0} sessions</dd></div></dl></div><div className="profile-panel"><p className="eyebrow">BODYWEIGHT</p><Link className="ticket-view-all" to="/share?category=bodyweight">Share bodyweight progress ↗</Link><div className="weight-row"><div><span>Current</span><strong>{profile?.currentWeight ?? '—'}<small> KG</small></strong></div><div><span>Target</span><strong>{profile?.targetWeight ?? '—'}<small> KG</small></strong></div></div></div></section><section className="profile-stats"><p className="eyebrow">LIFETIME</p><div className="profile-stat-grid"><div><span>Total workouts</span><strong>{workouts}</strong></div><div><span>Training volume</span><strong>{volume ? `${Math.round(volume).toLocaleString()} kg` : '—'}</strong></div><div><span>Training duration</span><strong>{duration ? `${Math.round(duration/60000)} min` : '—'}</strong></div><div><span>Personal records</span><strong>{personalRecords}</strong></div></div></section><section className="ticket-collection"><div className="ticket-collection-head"><div><p className="eyebrow">REP TICKETS / COLLECTION</p><h2>Rep Ticket Collection</h2></div><div className="ticket-discovery"><span>{featuredTickets.length} of {ticketCategories.length} categories collected</span><div className="ticket-discovery-track" role="progressbar" aria-label="Ticket categories collected" aria-valuemin={0} aria-valuemax={ticketCategories.length} aria-valuenow={featuredTickets.length}><i style={{width: `${featuredTickets.length / ticketCategories.length * 100}%`}} /></div></div><a className="ticket-view-all" href="/profile/tickets">Tickets collected ({tickets.length}) ↗</a></div><p className="ticket-showcase-note">One featured ticket per design. All your session tickets are in Tickets collected.</p><div className="ticket-category-grid">{ticketCategories.map(category => { const discovered = tickets.some(ticket => ticket.category === category.id); return <div key={category.id} className={discovered ? 'is-discovered' : ''}><strong>{discovered ? category.title : 'Locked'}</strong><span>{discovered ? `${tickets.filter(ticket => ticket.category === category.id).length} collected` : category.condition}</span></div> })}</div><div className="ticket-collection-list">{featuredTickets.map(ticket => <RepTicketCard key={ticket.id} ticket={ticket} compact animateReveal={!ticket.revealedAt} onRevealed={updated => setTickets(previous => previous.map(item => item.id === updated.id ? updated : item))}/>)}</div>{!tickets.length && <p>Complete a workout to earn your first ticket.</p>}</section><section className="achievements"><div className="section-heading"><div><p className="eyebrow">ACHIEVEMENTS / COLLECTION</p><h2>{achievements.filter(item => item.unlocked).length} unlocked</h2></div></div><div className="achievement-grid">{achievements.map((item) => <article key={item.id} className={item.unlocked ? 'achievement is-unlocked':'achievement'}><AchievementArtwork achievement={item} locked={!item.unlocked}/><strong>{item.title}</strong><small>{item.rarity} · {item.requirement}</small></article>)}</div></section><div className="profile-actions"><button className="profile-logout" onClick={() => void logOut()}>Log out</button></div></main><AppNavigation /><AnimatePresence>{editOpen && <motion.div className="profile-modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setEditOpen(false)}><motion.section className="profile-edit-sheet" role="dialog" aria-modal="true" aria-label="Edit profile" initial={{y:'100%'}} animate={{y:0}} exit={{y:'100%'}} transition={{type:'spring',stiffness:360,damping:34}} onClick={event => event.stopPropagation()}><div className="sheet-heading"><h2>Edit profile</h2><button aria-label="Close profile editor" onClick={() => setEditOpen(false)}>×</button></div><div className="profile-form"><label>Display name<input value={form.displayName ?? ''} onChange={event => setForm(previous => ({...previous,displayName:event.target.value}))} /></label><label>Username<input value={form.username ?? ''} onChange={event => setForm(previous => ({...previous,username:event.target.value}))} /></label><label>Fitness goal<select value={form.fitnessGoal ?? 'General fitness'} onChange={event => setForm(previous => ({...previous,fitnessGoal:event.target.value as TrainingGoal}))}>{goals.map(goal => <option key={goal}>{goal}</option>)}</select></label><label>Experience<select value={form.experience ?? 'Beginner'} onChange={event => setForm(previous => ({...previous,experience:event.target.value as 'Beginner'|'Intermediate'|'Advanced'}))}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label><label>Current weight<input type="number" value={form.currentWeight ?? ''} onChange={event => setForm(previous => ({...previous,currentWeight:Number(event.target.value)}))} /><span>KG</span></label><label>Target weight<input type="number" value={form.targetWeight ?? ''} onChange={event => setForm(previous => ({...previous,targetWeight:Number(event.target.value)}))} /><span>KG</span></label><label>Weekly target<select value={form.weeklyTarget ?? 3} onChange={event => setForm(previous => ({...previous,weeklyTarget:Number(event.target.value)}))}>{[1,2,3,4,5,6,7].map(value => <option key={value} value={value}>{value} sessions</option>)}</select></label><button className="profile-save" onClick={saveProfile}>Save profile</button></div></motion.section></motion.div>}</AnimatePresence><AnimatePresence>{avatarOpen && <motion.div className="profile-modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setAvatarOpen(false)}><motion.section className="avatar-sheet" role="dialog" aria-modal="true" aria-label="Choose avatar" initial={{y:'100%'}} animate={{y:0}} exit={{y:'100%'}} transition={{type:'spring',stiffness:360,damping:34}} onClick={event => event.stopPropagation()}><div className="sheet-heading"><h2>Choose avatar</h2><button aria-label="Close avatar picker" onClick={() => setAvatarOpen(false)}>×</button></div><div className="avatar-grid">{avatarColors.map((_,index) => <button key={index} aria-label={`Avatar ${index+1}`} onClick={() => { setForm(previous => ({...previous,avatar:String(index),customAvatar:undefined})); setProfile(previous => previous ? {...previous,avatar:String(index),customAvatar:undefined} : previous); setAvatarOpen(false); void (async()=>{await db.preferences.update('primary',{avatar:String(index),customAvatar:undefined,updatedAt:Date.now()})})() }}><Avatar index={index} size={82}/></button>)}</div><label className="avatar-upload">Upload custom image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={event => { uploadAvatar(event.target.files?.[0]); setAvatarOpen(false) }}/></label></motion.section></motion.div>}</AnimatePresence></div>
}
