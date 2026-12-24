import { useAppReducedMotion as useReducedMotion } from '../motionPreference'
import { motion } from 'motion/react'
import { NavLink } from 'react-router-dom'

const items = [['Home', '/', '⌂'], ['Train', '/train', '＋'], ['Progress', '/progress', '↗'], ['Library', '/library', '▤'], ['Profile', '/profile', '○']]

export function AppNavigation() {
  const reduce = useReducedMotion()
  return <nav className="app-nav" aria-label="Primary navigation">{items.map(([label, path, icon]) => <NavLink key={path} to={path} className={({ isActive }) => isActive ? 'nav-link is-active' : 'nav-link'}>{({ isActive }) => <><motion.span className="nav-icon" aria-hidden="true" animate={{ y: isActive && !reduce ? -2 : 0, scale: isActive && !reduce ? 1.08 : 1 }} transition={{ type: 'spring', stiffness: 400, damping: 24 }}>{icon}</motion.span><span>{label}</span>{isActive && <motion.span layoutId="nav-indicator" className="nav-indicator" transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 35 }} />}</>}</NavLink>)}</nav>
}
