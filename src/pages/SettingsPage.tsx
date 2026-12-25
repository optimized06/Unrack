import { Link } from 'react-router-dom'
import { AppNavigation } from '../components/AppNavigation'

export function SettingsPage() {
  return <div className="app-page">
    <header className="app-header"><span className="app-wordmark">UNRACK</span><span className="app-date">SETTINGS</span></header>
    <main className="settings-page">
      <Link to="/profile" className="ticket-view-all">← Profile</Link>
      <p className="eyebrow">PROFILE / SETTINGS</p><h1>Settings.</h1>
      <section><p className="eyebrow">ACCOUNT</p><h2>Profile settings</h2><p>Manage your athlete details and training preferences from Profile.</p><Link className="profile-edit-button" to="/profile">Open Profile ↗</Link></section>
    </main><AppNavigation />
  </div>
}
