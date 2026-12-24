import { setMotionPreference, useMotionPreference, type MotionPreference } from '../motionPreference'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AppNavigation } from '../components/AppNavigation'
import { getAppearance, setAppearance, type Appearance } from '../theme/theme'

export function SettingsPage() {
  const motion = useMotionPreference()
  const [appearance, setChoice] = useState(getAppearance)
  const select = (choice: Appearance, element: HTMLButtonElement) => {
    const rect = element.getBoundingClientRect()
    setAppearance(choice, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, () => setChoice(choice))
  }
  return <div className="app-page">
    <header className="app-header"><span className="app-wordmark">UNRACK</span><span className="app-date">SETTINGS</span></header>
    <main className="settings-page">
      <Link to="/profile" className="ticket-view-all">← Profile</Link>
      <p className="eyebrow">PROFILE / SETTINGS</p><h1>Settings.</h1>
      <section><p className="eyebrow">DISPLAY</p><h2>Appearance</h2>
        <p>Choose a theme for this device.</p>
        <div className="appearance-options" role="group" aria-label="Appearance">
          {(['dark','light','system'] as const).map(choice => <button key={choice} aria-pressed={appearance === choice}
            onClick={event => select(choice, event.currentTarget)}>{choice[0].toUpperCase() + choice.slice(1)}</button>)}
        </div>
      </section>
      <section><p className="eyebrow">ACCESSIBILITY</p><h2>Motion</h2><p>Control interface animations and exercise GIFs.</p><div className="appearance-options" role="group" aria-label="Motion">{(['system','full','reduced'] as MotionPreference[]).map(choice => <button key={choice} aria-pressed={motion === choice} onClick={() => setMotionPreference(choice)}>{choice === 'system' ? 'System' : choice === 'full' ? 'Full motion' : 'Reduced motion'}</button>)}</div></section>
    </main><AppNavigation />
  </div>
}
