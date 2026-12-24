import { useAppReducedMotion as useReducedMotion } from '../motionPreference'
import { motion } from 'motion/react'
import type { Onboarding } from './localAuth'

const environments = ['Gym', 'Home', 'Both'] as const
const equipment = ['No equipment', 'Dumbbells', 'Resistance bands', 'Pull-up bar', 'Kettlebells', 'Adjustable bench']
export function TrainingEnvironment({ value, onChange }: { value: Onboarding; onChange: (patch: Partial<Onboarding>) => void }) {
  const reduce = useReducedMotion()
  return <section className="environment-picker">
    <p className="eyebrow">WHERE DO YOU TRAIN?</p>
    <div className="environment-options">{environments.map(name =>
      <motion.button key={name} type="button" whileTap={reduce ? undefined : { scale: .98 }}
        className={value.environment === name ? 'auth-choice selected' : 'auth-choice'}
        aria-pressed={value.environment === name} onClick={() => onChange({ environment: name })}>
        <strong>{name}</strong>
      </motion.button>)}</div>
    {value.environment && value.environment !== 'Gym' && <>
      <p>Available at home</p>
      <div className="auth-options">{equipment.map(item => {
        const selected = value.homeEquipment ?? []
        return <button type="button" key={item} className={selected.includes(item) ? 'auth-choice selected' : 'auth-choice'}
          aria-pressed={selected.includes(item)} onClick={() => {
            const next = selected.includes(item) ? selected.filter(x => x !== item) :
              item === 'No equipment' ? [item] : [...selected.filter(x => x !== 'No equipment'), item]
            onChange({ homeEquipment: next })
          }}>{item}</button>
      })}</div>
    </>}
  </section>
}
