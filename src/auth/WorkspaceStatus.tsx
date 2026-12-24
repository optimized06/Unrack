import { useEffect, useState } from 'react'
import { auth } from './localAuth'

export function WorkspaceStatus() {
  const [label, setLabel] = useState('')
  useEffect(() => {
    let active = true
    void auth.restore().then(profile => {
      if (active) setLabel(profile === 'guest' || profile?.isGuest ? 'Guest workspace' : profile ? `Local profile · ${profile.name}` : '')
    })
    return () => { active = false }
  }, [])
  return label ? <p className="workspace-status">{label}<small>{label === 'Guest workspace' ? 'Existing guest data stays on this device.' : 'Workout data is separate from other profiles.'}</small></p> : null
}
