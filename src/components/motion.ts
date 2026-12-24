import type { Transition } from 'motion/react'

export const motionTokens = {
  micro: { duration: 0.14, ease: [0.22, 1, 0.36, 1] } satisfies Transition,
  component: { duration: 0.24, ease: [0.22, 1, 0.36, 1] } satisfies Transition,
  page: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } satisfies Transition,
  spring: { type: 'spring', stiffness: 420, damping: 32, mass: 0.7 } satisfies Transition,
}
