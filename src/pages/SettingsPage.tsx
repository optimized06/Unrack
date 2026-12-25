import { Link } from 'react-router-dom'
import { AppNavigation } from '../components/AppNavigation'
import { hapticsEnabled, setHapticsEnabled } from '../lib/haptics'
import { useState } from 'react'

export function SettingsPage() {
  const [haptics, setHaptics] = useState(hapticsEnabled)
  return <div className="app-page">
    <header className="app-header"><span className="app-wordmark">UNRACK</span><span className="app-date">SETTINGS</span></header>
    <main className="settings-page">
      <Link to="/profile" className="ticket-view-all">← Profile</Link>
      <p className="eyebrow">PROFILE / SETTINGS</p><h1>Settings.</h1>
      <section><p className="eyebrow">FEEDBACK</p><h2>Haptic feedback</h2><p>Short physical cues for selections and workout milestones.</p><button className="profile-edit-button" aria-pressed={haptics} onClick={() => { const next = !haptics; setHaptics(next); setHapticsEnabled(next) }}>{haptics ? 'Enabled' : 'Disabled'}</button></section><section><p className="eyebrow">ACCOUNT</p><h2>Profile settings</h2><p>Manage your athlete details and training preferences from Profile.</p><Link className="profile-edit-button" to="/profile">Open Profile ↗</Link></section>
    </main><AppNavigation />
  </div>
}
