import { useAppReducedMotion as useReducedMotion } from '../motionPreference'
import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import type { PosterData } from './posterData'
import { dimensions, renderPoster, type PosterOptions } from './posterRenderer'

export function ProgressPoster({ data, options, canvasRef, onReady }: {
  data:PosterData; options:PosterOptions; canvasRef:React.RefObject<HTMLCanvasElement | null>; onReady:(ready:boolean)=>void
}) {
  const reduce=useReducedMotion()
  const [fontsReady, setFontsReady]=useState(false)
  const readyRef=useRef(onReady)
  const previous=useRef<{data:PosterData; template:string} | null>(null)
  useEffect(() => { readyRef.current=onReady }, [onReady])
  useEffect(() => { let active=true; void document.fonts.ready.then(() => { if(active) setFontsReady(true) }); return () => { active=false } }, [])
  useEffect(() => {
    readyRef.current(false)
    if (!fontsReady || !canvasRef.current) return
    const canvas=canvasRef.current
    const animate=!reduce && (previous.current?.data !== data || previous.current.template !== options.template)
    previous.current={data,template:options.template}
    if (!animate) { renderPoster(canvas,data,options);readyRef.current(true);return }
    let frame=0
    const start=performance.now()
    let last=0
    const draw=(now:number)=>{
      const t=Math.min(1,(now-start)/420)
      if (now-last>30 || t===1) {
        renderPoster(canvas,data,options,1-Math.pow(1-t,3))
        last=now
      }
      if (t<1) frame=requestAnimationFrame(draw)
      else readyRef.current(true)
    }
    frame=requestAnimationFrame(draw)
    return ()=>cancelAnimationFrame(frame)
  }, [data, options, fontsReady, canvasRef, reduce])
  const size=dimensions[options.ratio]
  return <motion.div className="poster-mask" key={options.template + options.ratio}
    initial={reduce ? false : { clipPath:'inset(0 0 8% 0)', opacity:.7 }}
    animate={{ clipPath:'inset(0 0 0% 0)', opacity:1 }} transition={{ duration:reduce ? 0 : .28, ease:[.23,1,.32,1] }}>
    <canvas ref={canvasRef} className="progress-poster" style={{aspectRatio:`${size.width}/${size.height}`}}
      aria-label={`${data.title} progress poster`} role="img" />
  </motion.div>
}
