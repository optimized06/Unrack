import { useState } from 'react'
import { auth, type LocalProfile, type Onboarding } from './localAuth'
import { TrainingEnvironment } from './TrainingEnvironment'

export function TrainingPreferencesPage({ profile }: { profile: LocalProfile }) {
  const [value, setValue] = useState(profile.onboarding)
  const [error, setError] = useState('')
  const save = async () => {
    if (!value.environment || (value.environment !== 'Gym' && !value.homeEquipment?.length)) {
      setError('Choose a training environment and, for home training, available equipment.'); return
    }
    try {
      await auth.save({ ...profile, onboarding: value })
      window.location.assign(profile.onboarding.environment ? '/profile' : '/')
    } catch { setError('Could not save your preferences.') }
  }
  return <main className="auth-screen">
    <header className="auth-header"><strong>UNRACK</strong><span>TRAINING PREFERENCES</span></header>
    <section className="auth-panel"><h1>Training space.</h1>
      <TrainingEnvironment value={value} onChange={(patch: Partial<Onboarding>) => { setValue(v => ({ ...v, ...patch })); setError('') }} />
      {error && <p role="alert">{error}</p>}
      <button className="auth-primary" onClick={() => void save()}>Save preferences</button>
      {profile.onboarding.environment && <button className="auth-secondary" onClick={() => window.location.assign('/profile')}>Cancel</button>}
    </section>
  </main>
}
