// Swarm motion mathematics adapted from beUI Animated QR Code by Saurabh Chauhan (@starc007).
// MIT License. Source: https://beui.dev/components/motion/qr-code
import { useEffect, useRef } from 'react'
import type { TicketDesign } from '../data/ticketDesigns'
import { TicketIcon } from './TicketIcon'

type Props = {
  icon: TicketDesign['icon']
  color: string
  value: string
  run: boolean
  reducedMotion: boolean
  onDone?: () => void
}

const SIZE = 300
const DURATION = 1900
const hash = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453
  return x - Math.floor(x)
}
const ease = (t: number) => t * t * (3 - 2 * t)
const settle = (t: number) => Math.min(1, (1 - Math.exp(-7 * t) * (1 + 7 * t)) / (1 - 8 * Math.exp(-7)))

// Sample the exact Lucide artwork used on the ticket face, once per reveal.
function iconGeometry(svg: SVGSVGElement) {
  const paths = [...svg.querySelectorAll<SVGGeometryElement>('path,circle,line,rect,polyline,polygon,ellipse')]
  const points: { x: number; y: number }[] = []
  for (const shape of paths) {
    const length = shape.getTotalLength()
    for (let distance = 0; distance <= length; distance += .38) {
      const point = shape.getPointAtLength(distance)
      points.push({ x: 54 + point.x * 8, y: 42 + point.y * 8 })
    }
  }
  return points
}

export function RepTicketRevealCanvas({ icon, color, value, run, reducedMotion, onDone }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const iconRef = useRef<HTMLSpanElement>(null)
  const onDoneRef = useRef(onDone)
  useEffect(() => { onDoneRef.current = onDone }, [onDone])

  useEffect(() => {
    const canvas = canvasRef.current
    const svg = iconRef.current?.querySelector('svg')
    if (!canvas || !svg) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const points = iconGeometry(svg)
    if (!points.length) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = SIZE * dpr
    canvas.height = SIZE * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const particles = points.flatMap((point, index) => [0, 1, 2].map(offset => {
      const i = index * 3 + offset
      return {
        x: point.x + (hash(i + 4) - .5) * 12,
        y: point.y + (hash(i + 8) - .5) * 12,
        originX: 150 + (hash(i + 12) - .5) * 108,
        originY: 282 + hash(i + 15) * 12,
        seed: hash(i + 20),
        size: 1.3 + hash(i + 24) * 2.1,
      }
    }))
    // Bound drawing cost even for more complex icon outlines.
    const step = Math.max(1, Math.ceil(particles.length / 850))
    const sampled = particles.filter((_, index) => index % step === 0)
    let frame = 0
    let finished = false
    const start = performance.now()
    const draw = (now: number) => {
      const progress = !run || reducedMotion ? 1 : Math.min(1, (now - start) / DURATION)
      ctx.clearRect(0, 0, SIZE, SIZE)
      sampled.forEach((p, i) => {
        const delay = hash(i + 35) * .35
        const t = Math.max(0, Math.min(1, (progress - delay) / (1 - delay)))
        if (!t) return
        const k = settle(ease(t))
        const u = 1 - k
        const dx = p.x - p.originX
        const dy = p.y - p.originY
        // Rising embers give the flame its own upward motion. Other symbols
        // retain the same curved Swarm movement toward their exact outlines.
        const bend = (p.seed - .5) * (icon === 'flame' ? .8 : .45)
        const qx = p.originX + dx / 2 - dy * bend
        const qy = p.originY + dy / 2 + dx * bend
        const flutter = icon === 'flame' ? Math.sin(t * 15 + p.seed * 8) * 12 * (1 - k) : 0
        const x = u * u * p.originX + 2 * u * k * qx + k * k * p.x + flutter
        const y = u * u * p.originY + 2 * u * k * qy + k * k * p.y
        const vx = 2 * u * (qx - p.originX) + 2 * k * (p.x - qx)
        const vy = 2 * u * (qy - p.originY) + 2 * k * (p.y - qy)
        const stretch = 1 + Math.min(2.2, Math.hypot(vx, vy) / 110) * (1 - k)
        ctx.save()
        ctx.globalAlpha = Math.min(1, t * 7)
        ctx.translate(x, y)
        ctx.rotate(Math.atan2(vy, vx))
        ctx.fillStyle = icon === 'flame' && k < .85 && i % 4 === 0
          ? '#F2FFD0'
          : i % 5 === 0 ? '#DDE0E2' : color
        ctx.beginPath()
        ctx.roundRect(-p.size * stretch / 2, -p.size / stretch / 2, p.size * stretch, p.size / stretch, .7)
        ctx.fill()
        ctx.restore()
      })
      if (progress >= 1) {
        if (!finished && run) { finished = true; onDoneRef.current?.() }
        return
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [icon, color, run, reducedMotion])

  return <>
    <span ref={iconRef} aria-hidden="true" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden', opacity: 0, pointerEvents: 'none' }}><TicketIcon icon={icon} /></span>
    <canvas ref={canvasRef} className="rep-ticket-reveal-canvas" width={SIZE} height={SIZE}
      aria-label={`${icon} reward reveal · ${value}`} role="img" />
  </>
}
