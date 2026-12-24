import { useAppReducedMotion as useReducedMotion } from '../motionPreference'
import { motion } from 'motion/react'
import { templates, type PosterTemplate } from './posterRenderer'

export function ShareTemplateCarousel({ value, onChange }: { value:PosterTemplate; onChange:(value:PosterTemplate)=>void }) {
  const reduce=useReducedMotion()
  return <div className="studio-carousel" aria-label="Poster templates">
    {templates.map(t=><motion.button key={t.id} type="button" aria-pressed={value===t.id} onClick={()=>onChange(t.id)}
      whileTap={reduce ? undefined : {scale:.98}} className={`studio-template studio-template-${t.id}`}>
      <span className="template-art" style={{background:t.color}} aria-hidden="true"><b>UNRACK</b><i>01</i><em>REP.</em></span>
      <span><strong>{t.name}</strong><small>{t.description}</small></span>
    </motion.button>)}
  </div>
}
