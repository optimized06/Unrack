import { useAppReducedMotion } from '../motionPreference'
import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { exerciseMediaIdFor, exerciseMediaRegistry, type ExerciseMediaKind } from '../data/exerciseMedia'
import { localExerciseMedia } from '../data/localExerciseMedia'
import { exerciseSeed } from '../data/exerciseSeed'

type Props = { exerciseId?: string; name?: string; detail?: boolean; primaryMuscle?: string }
const speeds = [0.75, 1, 1.25]

export function ExerciseAnimation({ exerciseId, name = 'Exercise', detail = false, primaryMuscle = 'Strength' }: Props) {
  const normalizedName = name.trim().toLowerCase()
  const catalogId = exerciseSeed.find(item => item.name.toLowerCase() === normalizedName)?.id
  const resolvedId = exerciseId ?? catalogId ?? exerciseMediaIdFor(name)
  const definition = exerciseMediaRegistry[resolvedId]
  const local = localExerciseMedia[resolvedId] ?? (catalogId ? localExerciseMedia[catalogId] : undefined) ?? (name === 'Dumbbell Curl' || name === 'Dumbbell Bicep Curl' ? localExerciseMedia['dumbbell-curl'] : undefined)
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const reducedMotion = useAppReducedMotion(); const [isVisible, setIsVisible] = useState(true)
  const [revision, setRevision] = useState(0)
  const [failedMedia, setFailedMedia] = useState<string | null>(null)
  const [failedAnimation, setFailedAnimation] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => { const node = root.current; if (!node || !('IntersectionObserver' in window)) return; const observer = new IntersectionObserver(entries => setIsVisible(entries[0]?.isIntersecting ?? true), { threshold: .05 }); observer.observe(node); return () => observer.disconnect() }, [])
  const showAnimation = playing && isVisible && !reducedMotion && failedAnimation !== resolvedId
  if (local && failedMedia !== resolvedId) return <div ref={root} className={detail ? 'exercise-media exercise-media-detail exercise-animation local-exercise-media' : 'exercise-media exercise-animation local-exercise-media'} data-exercise-id={exerciseId ?? resolvedId}>
    <img key={String(revision) + String(showAnimation)} src={showAnimation ? local.animation : local.thumbnail} onError={() => { if (showAnimation) setFailedAnimation(resolvedId); else setFailedMedia(resolvedId) }} alt={`${name} demonstration`} loading={detail ? 'eager' : 'lazy'} width="180" height="180" decoding="async" />
    <div className="media-caption"><span>{detail ? 'LOCAL EXERCISE DEMO' : 'EXERCISE PREVIEW'}</span><strong>{primaryMuscle.toUpperCase()}</strong></div>
    {detail && <><div className="animation-controls" role="group" aria-label="Animation controls"><button onClick={() => setPlaying(value => !value)} aria-label={playing ? 'Pause demonstration' : 'Play demonstration'}>{playing ? <Pause size={15}/> : <Play size={15}/>}</button><button onClick={() => { setRevision(value => value + 1); setFailedAnimation(null); setPlaying(true) }} aria-label="Replay demonstration"><RotateCcw size={15}/></button></div><small className="media-attribution">© Gym visual — <a href="https://gymvisual.com/" target="_blank" rel="noreferrer">gymvisual.com</a></small></>}
  </div>
  if (!definition) return <div className={detail ? 'exercise-media exercise-media-detail exercise-media-fallback' : 'exercise-media exercise-media-fallback'}><span className="media-fallback-mark" aria-hidden="true">{primaryMuscle.slice(0, 2).toUpperCase()}</span><strong>{primaryMuscle}</strong><small>Exercise media unavailable</small></div>
  const animationClass = playing && isVisible && !reducedMotion ? `exercise-motion exercise-motion-${definition.kind}` : ''
  return <div ref={root} className={detail ? 'exercise-media exercise-media-detail exercise-animation' : 'exercise-media exercise-animation'} data-exercise-id={definition.exerciseId}>
    <div className="media-grid" />
    <svg className={`exercise-svg ${animationClass}`} style={{ animationDuration: `${3.6 / speed}s` }} viewBox="0 0 360 220" role="img" aria-label={`${definition.label} demonstration`}>
      <defs><linearGradient id={`skin-${definition.exerciseId}`} x1="0" x2="1"><stop stopColor="#b8b8b8" /><stop offset="1" stopColor="#777" /></linearGradient></defs>
      <g className="equipment" stroke="#d4fa52" strokeWidth="4" fill="none" strokeLinecap="round"><path d={definition.kind === 'bench-press' ? 'M62 178h238M93 160h174M115 160l-18 18M245 160l18 18M38 55h284' : definition.kind === 'squat' ? 'M44 35h272M72 35v145M288 35v145' : 'M178 43v120M133 174h90'} /><path d={definition.kind === 'bench-press' ? 'M74 50v14M286 50v14' : 'M42 181h276'} opacity=".3" /></g>
      <g className="body" fill="url(#skin-${definition.exerciseId})" stroke="#e5e5e5" strokeWidth="1.5" strokeLinejoin="round">
        <circle className="body-head" cx={definition.kind === 'bench-press' ? 135 : 180} cy={definition.kind === 'bench-press' ? 116 : 65} r="13" />
        <path className="body-torso" d={definition.kind === 'bench-press' ? 'M147 122c22-8 44-5 61 7l11 35h-80z' : 'M169 79c7-7 20-7 27 0l9 52-18 16-18-16z'} />
        <path className="body-arm body-arm-left" d={definition.kind === 'bench-press' ? 'M153 126l-20-28-11 5 22 37' : 'M171 86l-30 27-12-8 29-35'} />
        <path className="body-arm body-arm-right" d={definition.kind === 'bench-press' ? 'M187 126l21-28 11 5-22 37' : 'M191 86l31 27 12-8-30-35'} />
        <path className="body-leg body-leg-left" d={definition.kind === 'bench-press' ? 'M153 158l-12 42h15l22-40' : 'M170 137l-30 48 15 8 33-42'} />
        <path className="body-leg body-leg-right" d={definition.kind === 'bench-press' ? 'M190 158l13 42h15l-22-40' : 'M190 137l30 48-15 8-33-42'} />
        <path className="muscle-primary" d={definition.kind === 'bench-press' ? 'M153 126c14-9 31-8 43 1l-4 18-39-1z' : definition.kind === 'squat' ? 'M169 113l10 4 10-4 7 19-17 11-17-11z' : 'M138 107l12 4 9-8 8 12-19 15z'} />
        <path className="muscle-secondary" d={definition.kind === 'bench-press' ? 'M160 130c7-4 13-4 19 0' : definition.kind === 'squat' ? 'M165 123c-7 10-10 20-11 31M195 123c7 10 10 20 11 31' : 'M143 111c-6 5-8 11-8 17'} fill="none" stroke="#f2f2f2" strokeWidth="2" opacity=".45" />
        <path className="body-highlight" d={definition.kind === 'bench-press' ? 'M151 124c20-10 41-5 55 8' : 'M172 82c7-4 14-4 20 0'} fill="none" stroke="#fff" strokeWidth="2" opacity=".32" />
      </g>
      {definition.kind === 'bench-press' && <g className="bar-path"><path d="M55 60h250" /><path d="M74 52v16M286 52v16" strokeWidth="8" /></g>}
      {definition.kind === 'bicep-curl' && <g className="curl-bar"><path d="M116 145h128" /><path d="M126 136v18M234 136v18" strokeWidth="7" /></g>}
      {definition.kind === 'squat' && <g className="squat-bar"><path d="M118 60h124" /><path d="M128 52v16M232 52v16" strokeWidth="8" /></g>}
    </svg>
    <div className="media-caption"><span>{definition.status === 'complete' ? 'LOCAL DEMO / 3.6 SEC' : 'DEMO PENDING'}</span><strong>{definition.primaryMuscle.toUpperCase()}</strong></div>
    {detail && <div className="animation-controls" role="group" aria-label="Animation controls"><button onClick={() => setPlaying(value => !value)} aria-label={playing ? 'Pause demonstration' : 'Play demonstration'}>{playing ? <Pause size={15} /> : <Play size={15} />}</button><button onClick={() => setPlaying(true)} aria-label="Replay demonstration"><RotateCcw size={15} /></button><span>Speed</span>{speeds.map(value => <button key={value} className={speed === value ? 'is-active' : ''} onClick={() => setSpeed(value)}>{value}×</button>)}</div>}
  </div>
}

export type { ExerciseMediaKind }
