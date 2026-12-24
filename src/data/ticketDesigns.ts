import type { TicketCategory } from './db'

export type TicketDesign = { title: string; color: string; icon: 'flame'|'dumbbell'|'trophy'|'target'|'bolt'|'medal'; statLabel: string }
export const ticketDesigns: Record<TicketCategory, TicketDesign> = {
  grind: { title:'THE GRIND', color:'#D4FA52', icon:'flame', statLabel:'WORKOUT COMPLETE' },
  'heavy-hitter': { title:'HEAVY HITTER', color:'#C8C9CE', icon:'dumbbell', statLabel:'TOTAL VOLUME' },
  'limit-breaker': { title:'LIMIT BREAKER', color:'#DDB65C', icon:'trophy', statLabel:'PERSONAL RECORD' },
  'locked-in': { title:'LOCKED IN', color:'#A8A1E5', icon:'target', statLabel:'CONSISTENCY' },
  'against-the-odds': { title:'RESTED & READY', color:'#E9A17D', icon:'bolt', statLabel:'RECOVERY' },
  'built-different': { title:'BUILT DIFFERENT', color:'#86C5B5', icon:'medal', statLabel:'MILESTONE' },
}
