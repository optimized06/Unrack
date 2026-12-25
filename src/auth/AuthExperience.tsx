import { useAppReducedMotion as useReducedMotion } from '../motionPreference'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { auth, applyOnboarding, importGuestData, type LocalProfile, type Onboarding } from './localAuth'
import { db, seedPrograms, type TrainingGoal } from '../data/db'
import { AthleteAvatar } from '../components/AthleteAvatar'
import { TrainingEnvironment } from './TrainingEnvironment'
import { TrainingPreferencesPage } from './TrainingPreferencesPage'
import { availableAtHome, homeProgram } from '../data/homePrograms'
import { ageRangeFor, displayHeight, displayWeight, feetInchesToCm, fromKg, heightToCm, MAX_BODYWEIGHT_KG, MAX_HEIGHT_CM, MIN_HEIGHT_CM, onboardingWeights, splitHeight, toKg, validAge, validBodyweight, validHeight } from '../lib/measurements'
import './auth.css'

const goals: TrainingGoal[] = ['Build muscle', 'Build strength', 'Lose weight', 'Gain weight', 'General fitness']
const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export async function recommendProgram(profile: LocalProfile) {
  await seedPrograms()
  const programs = await db.programs.toArray()
  const o = profile.onboarding
  const splitMatches = (p:typeof programs[number]) => {
    const name=p.name.toLowerCase()
    switch (o.trainingSplit) {
      case 'Full body': return /full.?body/.test(name)
      case 'Upper / Lower': return /upper.*lower/.test(name)
      case 'Push / Pull / Legs': return /push.*pull.*legs/.test(name)
      case 'Body-part split': return /bro split|body.?part/.test(name)
      default: return false
    }
  }
  const score = (p: typeof programs[number]) =>
    (p.goals.includes(o.goal) ? 5 : 0) + (p.experience === o.experience ? 3 : 0) -
    Math.abs(p.daysPerWeek - o.days.length) * 2 + (splitMatches(p) ? 6 : 0)
  const candidates = programs.filter(p => o.environment === 'Home' ? homeProgram(p) && availableAtHome(p, o.homeEquipment ?? []) :
    o.environment === 'Gym' ? !homeProgram(p) : !homeProgram(p) || availableAtHome(p, o.homeEquipment ?? []))
  return candidates.sort((a, b) => score(b) - score(a))[0]
}

async function saveRecommendedPlan(programId:string, goal:Onboarding['goal']) {
  await db.plans.put({ id:'selected', goal, programId, updatedAt:Date.now() })
}

export function AuthExperience({ initial, children }: { initial: LocalProfile | 'guest' | null; children: ReactNode }) {
  const [profile, setProfile] = useState(initial)
  const [mode, setMode] = useState<'welcome' | 'register' | 'switch'>('welcome')
  const [switching, setSwitching] = useState(window.location.pathname === '/auth')
  const [profiles, setProfiles] = useState<LocalProfile[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const reduce = useReducedMotion()
  const enter = async (id: string | null) => {
    try {
      setBusy(true); setError('')
      const next = await auth.signIn(id)
      // Reload clears in-memory workout state when changing databases.
      window.location.assign(next === 'guest' ? '/onboarding' : (next.onboarding.completed ? '/' : '/onboarding'))
    } catch { setError('Could not open this local profile.'); setBusy(false) }
  }
  const showSwitch = async () => {
    setProfiles((await auth.profiles()).filter(p => !p.isGuest)); setMode('switch'); setError('')
  }
  const register = async (event: FormEvent) => {
    event.preventDefault()
    try {
      setBusy(true); setError('')
      const next = await auth.register(name, email, username)
      await auth.signIn(next.id)
      window.location.assign('/onboarding')
    } catch (e) { setError(e instanceof Error ? e.message : 'Registration failed.'); setBusy(false) }
  }
  const logout = async () => { await auth.logout(); window.location.assign('/auth') }
  if (profile && profile !== 'guest' && window.location.pathname === '/avatars') {
    return <AvatarPicker profile={profile} onUpdate={setProfile} />
  }
  if (profile && profile !== 'guest' && (window.location.pathname === '/training-preferences' || (profile.onboarding.completed && !profile.onboarding.environment))) {
    return <TrainingPreferencesPage profile={profile} />
  }
  if (profile && !switching) {
    if (profile !== 'guest' && !profile.onboarding.completed) return <OnboardingFlow profile={profile} onUpdate={setProfile} onExit={logout} />
    return <>{children}</>
  }
  return <main className="auth-screen">
    <header className="auth-header"><strong>UNRACK</strong><span>LOCAL PROFILE / PROTOTYPE</span></header>
    <AnimatePresence mode="wait">
      <motion.section className="auth-panel" key={mode} initial={{ opacity: 0, y: reduce ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .2 }}>
        {mode === 'welcome' && <>
          <p className="eyebrow">YOUR TRAINING SPACE</p>
          <div className="auth-title-mask"><motion.h1 initial={{ y: reduce ? 0 : '100%' }} animate={{ y: 0 }} transition={{ duration: .4, ease: [0.23, 1, 0.32, 1] }}>Earn every<br /><em>rep.</em></motion.h1></div>
          <motion.p className="auth-welcome-note" initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : .18, duration: .24 }}>Ready when you are. Your training history stays on this device.</motion.p>
          <button className="auth-primary" disabled={busy} onClick={() => void enter(null)}>Continue as guest</button>
          <button className="auth-secondary" onClick={() => void showSwitch()}>Choose existing profile</button>
          {profile && <button className="auth-secondary" onClick={() => { setSwitching(false); window.history.replaceState(null, '', '/') }}>Return to training</button>}
          {profile && <button className="auth-secondary" onClick={() => void logout()}>Log out</button>}
        </>}
        {mode === 'register' && <form onSubmit={register}>
          <p className="eyebrow">01 / LOCAL REGISTRATION</p><h2>Create profile.</h2>
          <label>Name<input required maxLength={80} value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></label>
          <label>Email<input required type="email" maxLength={254} value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
          <label>Username (optional)<input maxLength={30} pattern="[a-zA-Z0-9_]*" value={username} onChange={e => setUsername(e.target.value)} /></label>
          <button className="auth-primary" disabled={busy}>Continue to onboarding</button>
          <button type="button" className="auth-secondary" onClick={() => setMode('welcome')}>Back</button>
        </form>}
        {mode === 'switch' && <>
          <p className="eyebrow">ON THIS DEVICE</p><h2>Choose profile.</h2>
          {profiles.length === 0 && <p>No local profiles yet.</p>}
          {profiles.map(p => <button key={p.id} className="auth-choice" disabled={busy} onClick={() => void enter(p.id)}>{p.name} <span>{p.username ? '@' + p.username : 'Local profile'}</span></button>)}
          <button className="auth-secondary" onClick={() => void enter(null)}>Continue as guest</button>
          <button className="auth-secondary" onClick={() => setMode('welcome')}>Back</button>
        </>}
        {error && <p role="alert">{error}</p>}
      </motion.section>
    </AnimatePresence>
    <footer>Local prototype authentication. Profiles stay on this device and are not secured online accounts.</footer>
  </main>
}

function OnboardingFlow({ profile, onUpdate, onExit }: { profile: LocalProfile; onUpdate: (p: LocalProfile) => void; onExit: () => Promise<void> }) {
  const o = profile.onboarding
  const [heightPartsValid, setHeightPartsValid] = useState(true)
  const weights = onboardingWeights(o)
  const [importGuest, setImportGuest] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [recommendation, setRecommendation] = useState('')
  const reduce = useReducedMotion()
  const update = (patch: Partial<Onboarding>) => {
    const next = { ...profile, onboarding: { ...o, ...patch } }
    onUpdate(next)
    void auth.save(next).catch(() => setError('Could not save onboarding progress.'))
  }
  const next = async () => {
    if (!profile.name.trim() || profile.name.length > 80) { setError('Enter a name of up to 80 characters.'); return }
    if (o.step === 0 && !validAge(o.age)) { setError('Enter a whole-number age between 18 and 120.'); return }
    if (o.step === 0 && !heightPartsValid) { setError('Enter inches between 0 and 11.99.'); return }
    if (o.step === 0 && !validHeight(o.height)) { setError('Enter a height between 80 and 250 cm.'); return }
    if (o.step === 0 && (!validBodyweight(weights.currentWeight) || !validBodyweight(weights.targetWeight))) {
      setError('Weight must be 400 kg (881.84 lb) or less.'); return
    }
    if (o.step === 1 && !o.days.length) { setError('Choose at least one training day.'); return }
    if (o.step === 1 && (!o.environment || (o.environment !== 'Gym' && !o.homeEquipment?.length))) { setError('Choose where you train and your available home equipment.'); return }
    setError('')
    if (o.step < 2) {
      update({ step: o.step + 1 })
      if (o.step === 1) {
        try { setRecommendation((await recommendProgram(profile))?.name ?? '') }
        catch { setError('Could not load a recommendation yet.') }
      }
      return
    }
    try {
      setBusy(true)
      const program = await recommendProgram(profile)
      if (importGuest && !profile.isGuest) await importGuestData(profile.id)
      const completed = { ...profile, onboarding: { ...o, completed: true } }
      await applyOnboarding(completed)
      if (program) await saveRecommendedPlan(program.id, o.goal)
      await auth.save(completed)
      window.location.assign('/')
    } catch { setError('Could not finish setup. Your progress is saved on this device.'); setBusy(false) }
  }
  return <main className="auth-screen">
    <header className="auth-header"><strong>UNRACK</strong><button className="auth-link" onClick={() => void onExit()}>Log out</button></header>
    <section className="auth-panel">
      <p className="eyebrow">PROFILE SETUP / {o.step + 1} OF 3</p>
      <div className="auth-progress" role="progressbar" aria-label="Onboarding progress" aria-valuenow={o.step + 1} aria-valuemin={0} aria-valuemax={3}>
        <motion.div animate={{ scaleX: (o.step + 1) / 3 }} transition={{ duration: reduce ? 0 : .2 }} />
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={o.step} initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .18 }}>
          {o.step === 0 && <>
            <h2>Your profile.</h2>
            <label>Name<input maxLength={80} value={profile.name} onChange={e => { const p = { ...profile, name: e.target.value }; onUpdate(p); void auth.save(p) }} /></label>
            <p>Choose an avatar</p><button className="auth-choice auth-avatar-link" onClick={() => window.location.assign('/avatars')}><AthleteAvatar index={Number(o.avatar)} size={48} /> Select avatar ↗</button>
            <label>Age<input type="number" inputMode="numeric" min={18} max={120} step={1} placeholder="Enter your age"
              value={o.age ?? ''} aria-invalid={o.age !== undefined && !validAge(o.age) || undefined}
              onChange={e => { setError(''); const age=e.target.value === '' ? undefined : Number(e.target.value)
                if (age === undefined || Number.isFinite(age)) update({ age, ageRange:age !== undefined && validAge(age) ? ageRangeFor(age) : undefined }) }} /></label>
            {o.age !== undefined && !validAge(o.age) && <p className="auth-weight-error" role="alert">Enter a whole-number age between 18 and 120.</p>}
            <OnboardingHeightField value={o.height} unit={o.heightUnit ?? 'cm'}
              onUnit={heightUnit => { setHeightPartsValid(true); setError(''); update({ heightUnit }) }}
              onPartsValid={setHeightPartsValid}
              onValue={height => { setError(''); update({ height }) }} />
            {(['currentWeight','targetWeight'] as const).map(field => <OnboardingWeightField key={field}
              label={field === 'currentWeight' ? 'Current weight' : 'Target weight'} units={o.units} value={weights[field]}
              onUnits={units => update({ ...weights, units })}
              onValue={value => { setError(''); update({ ...weights, [field]:value }) }} />)}
          </>}
          {o.step === 1 && <>
            <h2>Your training.</h2>
            <TrainingEnvironment value={o} onChange={update} />
            <label>Fitness goal<select value={o.goal} onChange={e => update({ goal: e.target.value as Onboarding['goal'] })}>{goals.map(g => <option key={g}>{g}</option>)}</select></label>
            <label>Experience<select value={o.experience} onChange={e => update({ experience: e.target.value as Onboarding['experience'] })}>{['Beginner','Intermediate','Advanced'].map(v => <option key={v}>{v}</option>)}</select></label>
            <p>Preferred training days</p><div className="auth-options">{dayNames.map((d, i) => <button key={d} className={o.days.includes(i) ? 'auth-choice selected' : 'auth-choice'} aria-pressed={o.days.includes(i)} onClick={() => update({ days: o.days.includes(i) ? o.days.filter(x => x !== i) : [...o.days, i] })}>{d}</button>)}</div>
            <label>Preferred training split<select value={o.trainingSplit ?? 'No preference'}
              onChange={e => update({ trainingSplit:e.target.value as Onboarding['trainingSplit'] })}>
              {(['No preference','Full body','Upper / Lower','Push / Pull / Legs','Body-part split'] as const).map(split => <option key={split}>{split}</option>)}
            </select></label>
          </>}
          {o.step === 2 && <>
            <h2>Ready, {profile.name}.</h2>
            <p>Your recommended program</p><div className="auth-recommendation">{recommendation || 'Your training plan will be selected from your preferences.'}</div>
            {!profile.isGuest && <label className="auth-check"><input type="checkbox" checked={importGuest} onChange={e => setImportGuest(e.target.checked)} /> Copy existing guest workout data to this profile</label>}
          </>}
        </motion.div>
      </AnimatePresence>
      {error && <p role="alert">{error}</p>}
      <button className="auth-primary" disabled={busy || !profile.name.trim()} onClick={() => void next()}>{o.step === 2 ? 'Enter UNRACK ↗' : 'Continue ↗'}</button>
      {o.step > 0 && <button className="auth-secondary" onClick={() => update({ step: o.step - 1 })}>Back</button>}
    </section>
  </main>
}

function OnboardingHeightField({ value, unit, onUnit, onValue, onPartsValid }: {
  value?:number; unit:'cm'|'in'; onUnit:(unit:'cm'|'in')=>void; onValue:(cm?:number)=>void; onPartsValid:(valid:boolean)=>void
}) {
  const invalid=value !== undefined && !validHeight(value)
  const min=MIN_HEIGHT_CM
  const max=MAX_HEIGHT_CM
  return <div className="auth-weight-field">
    <label htmlFor="onboarding-height">Height</label>
    <div className="auth-weight-input">
      {unit === 'in' ? <FeetInchesInput value={value} onValue={onValue} onValidity={onPartsValid} /> :
      <input id="onboarding-height" type="number" inputMode="decimal" min={min} max={max} step="any"
        value={displayHeight(value,unit)} aria-invalid={invalid || undefined} aria-describedby={invalid ? 'height-error' : undefined}
        onChange={e=>{ const n=e.target.value === '' ? undefined : Number(e.target.value)
          if (n === undefined || Number.isFinite(n)) onValue(n === undefined ? undefined : heightToCm(n,unit)) }} />}
      <select aria-label="Height unit" value={unit} onChange={e=>onUnit(e.target.value as 'cm'|'in')}>
        <option value="cm">cm</option><option value="in">ft/in</option>
      </select>
    </div>
    {invalid && <small id="height-error" className="auth-weight-error" role="alert">Enter a height between 80 and 250 cm (2 ft 7.5 in–8 ft 2.4 in).</small>}
  </div>
}

function FeetInchesInput({ value, onValue, onValidity }: { value?:number; onValue:(cm?:number)=>void; onValidity:(valid:boolean)=>void }) {
  const [initial]=useState(()=>splitHeight(value))
  const [feet,setFeet]=useState(initial.feet)
  const [inches,setInches]=useState(initial.inches)
  const validParts=(f:string,i:string)=> (f === '' || (Number.isInteger(Number(f)) && Number(f)>=0)) &&
    (i === '' || (Number.isFinite(Number(i)) && Number(i)>=0 && Number(i)<12))
  const change=(f:string,i:string)=>{
    const valid=validParts(f,i)
    onValidity(valid)
    if (valid) onValue(f === '' && i === '' ? undefined : feetInchesToCm(Number(f),Number(i)))
  }
  const invalid=!validParts(feet,inches)
  return <>
    <div className="auth-height-part"><input id="onboarding-height" aria-label="Height in feet" type="number" inputMode="numeric" min={0} step={1}
      value={feet} onChange={e=>{setFeet(e.target.value);change(e.target.value,inches)}} /><span>ft</span></div>
    <div className="auth-height-part"><input aria-label="Height in inches" type="number" inputMode="decimal" min={0} max={11.99} step="any"
      value={inches} onChange={e=>{setInches(e.target.value);change(feet,e.target.value)}} /><span>in</span></div>
    {invalid && <small className="auth-height-parts-error auth-weight-error" role="alert">Use whole feet and 0–11.99 inches.</small>}
  </>
}

function OnboardingWeightField({ label, units, value, onUnits, onValue }: {
  label:string; units:Onboarding['units']; value?:number
  onUnits:(units:Onboarding['units'])=>void; onValue:(kg?:number)=>void
}) {
  const id=label.toLowerCase().replaceAll(' ','-')
  const unit=units === 'metric' ? 'kg' : 'lb'
  const max=Math.floor(fromKg(MAX_BODYWEIGHT_KG,units)*100)/100
  const tooHigh=value !== undefined && value > MAX_BODYWEIGHT_KG
  return <div className="auth-weight-field">
    <label htmlFor={id}>{label}</label>
    <div className="auth-weight-input">
      <input id={id} type="number" inputMode="decimal" min={0} max={max} step="any"
        value={displayWeight(value,units)} aria-invalid={tooHigh || undefined} aria-describedby={tooHigh ? `${id}-error` : undefined}
        onChange={e=>{ const n=Number(e.target.value); if (!e.target.value) onValue(undefined)
          else if (Number.isFinite(n) && n >= 0) onValue(toKg(n,units)) }} />
      <select aria-label={`${label} unit`} value={units} onChange={e=>onUnits(e.target.value as Onboarding['units'])}>
        <option value="metric">kg</option><option value="imperial">lb</option>
      </select>
    </div>
    {tooHigh && <small id={`${id}-error`} className="auth-weight-error" role="alert">Weight must be {max} {unit} or less.</small>}
  </div>
}

function AvatarPicker({ profile, onUpdate }: { profile: LocalProfile; onUpdate: (p: LocalProfile) => void }) {
  const [selected, setSelected] = useState(Number(profile.onboarding.avatar) || 0)
  const [custom, setCustom] = useState<string>()
  const [useCustom, setUseCustom] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (profile.onboarding.completed) void db.preferences.get('primary').then(pref => {
      if (pref?.customAvatar) { setCustom(pref.customAvatar); setUseCustom(true) }
    })
  }, [profile.onboarding.completed])
  const upload = (file?: File) => {
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 1024 * 1024) {
      setError('Choose a PNG, JPEG or WebP image under 1 MB.'); return
    }
    const reader = new FileReader()
    reader.onload = () => { if (typeof reader.result === 'string') { setCustom(reader.result); setUseCustom(true); setError('') } }
    reader.onerror = () => setError('Could not read this image.')
    reader.readAsDataURL(file)
  }
  const save = async () => {
    try {
      setBusy(true)
      const next = { ...profile, onboarding: { ...profile.onboarding, avatar: String(selected) } }
      await auth.save(next)
      if (next.onboarding.completed) await db.preferences.update('primary', { avatar: String(selected), customAvatar: useCustom ? custom : undefined, updatedAt: Date.now() })
      onUpdate(next)
      window.location.assign(next.onboarding.completed ? '/profile' : '/onboarding')
    } catch { setError('Could not save your avatar.'); setBusy(false) }
  }
  return <main className="auth-screen">
    <header className="auth-header"><strong>UNRACK</strong><span>AVATAR COLLECTION</span></header>
    <section className="auth-panel">
      <p className="eyebrow">YOUR IDENTITY</p><h1>Choose an avatar.</h1>
      <div className="auth-avatar-grid">{Array.from({ length: 11 }, (_, index) => <button key={index} className={!useCustom && selected === index ? 'auth-choice selected' : 'auth-choice'} aria-pressed={!useCustom && selected === index} onClick={() => { setSelected(index); setUseCustom(false) }}>
        <AthleteAvatar index={index} size={80} /><span>Edition {String(index + 1).padStart(2, '0')}</span>
      </button>)}</div>
      {profile.onboarding.completed && <label>Upload a custom avatar<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => upload(e.target.files?.[0])} /></label>}
      {useCustom && custom && <img className="auth-custom-preview" src={custom} alt="Selected custom avatar" />}
      {error && <p role="alert">{error}</p>}
      <button className="auth-primary" disabled={busy} onClick={() => void save()}>Save avatar</button>
      <button className="auth-secondary" onClick={() => window.location.assign(profile.onboarding.completed ? '/profile' : '/onboarding')}>Cancel</button>
    </section>
  </main>
}
