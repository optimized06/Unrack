import { type RepTicket } from '../data/db'
import { ticketCategories } from '../data/repTickets'

export async function shareRepTicket(ticket: RepTicket) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080; canvas.height = 1350
  const context = canvas.getContext('2d')
  if (!context) return
  const colors: Record<RepTicket['category'], string> = { grind:'#D4FA52', 'heavy-hitter':'#C8B893', 'limit-breaker':'#E9E8E2', 'locked-in':'#A4B4AD', 'against-the-odds':'#BDA88E', 'built-different':'#D9BE78' }
  context.fillStyle = '#0C0C0C'; context.fillRect(0, 0, 1080, 1350)
  context.fillStyle = colors[ticket.category]; context.fillRect(72, 72, 936, 1206)
  context.fillStyle = '#151515'; context.font = '900 56px Arial'; context.fillText('UNRACK', 132, 172)
  context.font = '700 32px Arial'; context.fillText('REP TICKET  /  ' + ticket.serial, 132, 240)
  context.font = '900 82px Arial'; context.fillText(ticketCategories.find(item => item.id === ticket.category)?.title.toUpperCase() ?? 'REP TICKET', 132, 430, 820)
  context.font = '700 40px Arial'; context.fillText(ticket.workoutName, 132, 550, 820)
  context.font = '32px Arial'; context.fillText(new Date(ticket.workoutDate).toLocaleDateString(), 132, 610)
  context.fillText(`${ticket.sets} sets  /  ${ticket.reps} reps  /  ${Math.round(ticket.volume).toLocaleString()} kg`, 132, 750, 820)
  context.font = '700 48px Arial'; context.fillText(ticket.message, 132, 1000, 820)
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
  if (!blob) return
  const file = new File([blob], `unrack-${ticket.serial}.png`, { type:'image/png' })
  if (navigator.canShare?.({ files:[file] })) { try { await navigator.share({ files:[file], title:'UNRACK Rep Ticket' }); return } catch (error) { if (error instanceof DOMException && error.name === 'AbortError') return } }
  const link = document.createElement('a'); const url = URL.createObjectURL(blob); link.href = url; link.download = file.name; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

