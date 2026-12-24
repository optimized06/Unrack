import { useAppReducedMotion as useReducedMotion } from '../motionPreference'
import { useState } from 'react'
import { motion, useMotionValue, useTransform } from 'motion/react'
import { MoreHorizontal, Share2 } from 'lucide-react'
import { type RepTicket } from '../data/db'
import { revealRepTicket } from '../data/repTickets'
import { shareRepTicket } from '../lib/shareRepTicket'
import { RepTicketRevealCanvas } from './RepTicketRevealCanvas'
import { TicketIcon } from './TicketIcon'
import { ticketDesigns } from '../data/ticketDesigns'

type Props = { ticket: RepTicket; onRevealed?: (ticket: RepTicket) => void; compact?: boolean; animateReveal?: boolean }

export function RepTicketCard({ ticket, onRevealed, compact = false, animateReveal = false }: Props) {
  const reduce = useReducedMotion()
  const [revealed, setRevealed] = useState(Boolean(ticket.revealedAt))
  const [tearing, setTearing] = useState(false)
  const [particleRun, setParticleRun] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(!compact)
  const x = useMotionValue(0)
  const progress = useTransform(x, [0, 240], [0, 1])
  const seamClip = useTransform(progress, [0, 1], ['inset(0 0 0% 0)', 'inset(0 0 100% 0)'])
  const stubRotate = useTransform(x, [0, 240], [0, 12])
  const stubY = useTransform(x, [0, 240], [0, 120])
  const design = ticketDesigns[ticket.category]
  const reveal = async () => { if (tearing || revealed) return; setTearing(true); if ('vibrate' in navigator) navigator.vibrate([10, 16]); const updated = await revealRepTicket(ticket.id); if (updated) { setRevealed(true); setParticleRun(animateReveal); onRevealed?.(updated) }; setTearing(false) }
  const finishDrag = () => { if (x.get() >= 168) void reveal(); else x.set(0) }
  return <article className={`rep-ticket ticket-${ticket.category}${compact ? ' is-compact' : ''}${revealed ? ' is-revealed' : ''}`} style={{'--ticket-paper':design.color} as Record<string,string>} aria-label={`${design.title} ticket for ${ticket.workoutName}`}>
    <div className="ticket-tear-stage"><div className="ticket-main ticket-section"><div className="ticket-topline"><strong>UNRACK</strong><span>REP TICKET / {design.title}</span></div><div className="ticket-icon"><TicketIcon icon={design.icon} size={34} strokeWidth={2.2} /></div><span className="ticket-kicker">EARN EVERY REP.</span><h3>{design.title}</h3><p>{ticket.workoutName}</p><div className="ticket-bottomline"><span>{new Date(ticket.workoutDate).toLocaleDateString(undefined,{day:'2-digit',month:'short',year:'numeric'})}</span><span>{ticket.serial}</span></div></div><motion.div className="ticket-tear-seam" style={{ clipPath:seamClip }} aria-hidden="true" /><motion.div className="ticket-stub ticket-section" style={{ x, rotate:stubRotate, y:stubY }} drag={!reduce && !revealed ? 'x' : false} dragConstraints={{left:0,right:240}} dragElastic={.08} onDragEnd={finishDrag}><span className="ticket-stub-label">{revealed ? 'TORN' : 'SWIPE'}<br />{revealed ? 'OPEN' : 'TO TEAR'}</span><span className="ticket-stub-arrow">→</span><span className="ticket-barcode" aria-hidden="true" /></motion.div>{revealed && <div className="ticket-menu-wrap"><button type="button" className="ticket-menu-button" aria-label="Ticket options" aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}><MoreHorizontal size={18} /></button>{menuOpen && <div className="ticket-menu"><button type="button" onClick={() => { setMenuOpen(false); void shareRepTicket(ticket) }}><Share2 size={14} /> Share ticket</button></div>}</div>}</div>
    {!revealed && <div className="ticket-prompt"><span className="ticket-swipe-hint">DRAG THE TICKET RIGHT <b>→</b></span><button type="button" onClick={() => void reveal()}>Tap to reveal</button></div>}
    {revealed && (!compact || detailsOpen) && <motion.div className="ticket-reveal" initial={reduce ? false : {opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:reduce ? 0 : .24}}>{animateReveal && <RepTicketRevealCanvas icon={design.icon} color={design.color} value={`${Math.round(ticket.volume).toLocaleString()} KG`} run={particleRun} reducedMotion={Boolean(reduce)} onDone={() => setParticleRun(false)} />}<span>COLLECTED TICKET · {design.statLabel}</span><strong>{ticket.workoutName}</strong><p>{design.title} · {new Date(ticket.workoutDate).toLocaleDateString(undefined,{day:'2-digit',month:'short',year:'numeric'})} · {ticket.serial}</p><div className="ticket-facts">{Math.round(ticket.volume).toLocaleString()} kg volume <i /> {ticket.sets} sets <i /> {ticket.reps} reps</div><div className="ticket-reveal-actions"><button type="button" className="ticket-share" onClick={() => void shareRepTicket(ticket)}><Share2 size={15} /> Share</button></div></motion.div>}
    {compact && revealed && !detailsOpen && <button type="button" className="ticket-card-open" onClick={() => setDetailsOpen(true)}>View ticket details ↗</button>}
  </article>
}
