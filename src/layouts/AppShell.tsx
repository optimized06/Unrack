import { Outlet } from 'react-router-dom'
import { LaunchReveal } from '../components/LaunchReveal'

export function AppShell() {
  return <main className="min-h-screen bg-ink text-paper antialiased"><LaunchReveal /><Outlet /></main>
}
