import { useEffect, useState } from 'react'
import { db, type WorkoutSession } from '../data/db'

export function HoldCountdown({ session, exerciseId, seconds, onComplete }: {
  session: WorkoutSession; exerciseId: string; seconds: number; onComplete: () => void
}) {
  const initial = session.holdTimer?.exerciseId === exerciseId ? session.holdTimer : undefined
  const [endsAt, setEndsAt] = useState(initial?.endsAt)
  const [remaining, setRemaining] = useState(() => initial?.endsAt ? Math.max(0, initial.endsAt - Date.now()) : initial?.remainingMs ?? seconds * 1000)
  useEffect(() => {
    if (!endsAt) return
    const tick = () => {
      const ms = Math.max(0, endsAt - Date.now())
      setRemaining(ms)
      if (!ms) {
        setEndsAt(undefined)
        void db.sessions.update(session.id, { holdTimer: undefined })
        onComplete()
      }
    }
    tick()
    const interval = window.setInterval(tick, 200)
    return () => window.clearInterval(interval)
  }, [endsAt, session.id, onComplete])
  const toggle = () => {
    if (endsAt) {
      const ms = Math.max(0, endsAt - Date.now())
      setRemaining(ms); setEndsAt(undefined)
      void db.sessions.update(session.id, { holdTimer: { exerciseId, remainingMs: ms } })
    } else {
      const ms = remaining || seconds * 1000
      const end = Date.now() + ms
      setEndsAt(end)
      void db.sessions.update(session.id, { holdTimer: { exerciseId, endsAt: end, remainingMs: ms } })
    }
  }
  const fraction = Math.min(1, remaining / (seconds * 1000))
  return <section className="hold-countdown">
    <div className="hold-ring" style={{ background: `conic-gradient(#d4fa52 ${fraction * 360}deg,#343434 0)` }}><strong>{Math.ceil(remaining / 1000)}s</strong></div>
    <div><p className="eyebrow">TIMED SET</p><button className="auth-choice" onClick={toggle}>{endsAt ? 'Pause' : remaining < seconds * 1000 && remaining > 0 ? 'Resume' : 'Start timer'}</button></div>
  </section>
}
