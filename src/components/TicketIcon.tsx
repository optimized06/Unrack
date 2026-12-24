import { Dumbbell, Flame, Medal, Target, Trophy, Zap, type LucideProps } from 'lucide-react'
import type { TicketDesign } from '../data/ticketDesigns'

const icons = { flame: Flame, dumbbell: Dumbbell, trophy: Trophy, target: Target, bolt: Zap, medal: Medal }

export function TicketIcon({ icon, ...props }: LucideProps & { icon: TicketDesign['icon'] }) {
  const Icon = icons[icon]
  return <Icon {...props} />
}
