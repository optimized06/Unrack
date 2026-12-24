import { useAppReducedMotion as useReducedMotion } from '../motionPreference'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Download, Share2 } from 'lucide-react'
import { motion } from 'motion/react'
import { AppNavigation } from '../components/AppNavigation'
import { db } from '../data/db'
import { categoryLabels, loadPosterData, shareCategories, type PosterData, type ShareCategory } from './posterData'
import { type PosterOptions } from './posterRenderer'
import { ShareTemplateCarousel } from './ShareTemplateCarousel'
import { ProgressPoster } from './ProgressPoster'
import { PosterCustomization } from './PosterCustomization'
import { PosterPhotoEditor } from './PosterPhotoEditor'
import { posterBlob, savePoster, sharePoster } from './posterExportService'
import './share-studio.css'

export function ShareStudio() {
  const [params,setParams]=useSearchParams()
  const requested=params.get('category')
  const category:ShareCategory=shareCategories.find(c=>c===requested) ?? 'workout'
  const sessionId=params.get('session') ?? undefined
  const exerciseId=params.get('exercise') ?? undefined
  const [data,setData]=useState<PosterData | null>(null)
  const [loadedKey,setLoadedKey]=useState('')
  const requestKey=JSON.stringify([category,sessionId,exerciseId])
  const [choices,setChoices]=useState<{exercises:Array<{id:string;name:string}>;sessions:Array<{id:string;name:string}>}>({exercises:[],sessions:[]})
  const [options,setOptions]=useState<PosterOptions>({
    template:'volt',ratio:'portrait',showName:false,name:'',showDate:true,headline:'',selected:[],photo:null,
  })
  const [ready,setReady]=useState(false)
  const [busy,setBusy]=useState(false)
  const [notice,setNotice]=useState('')
  const canvasRef=useRef<HTMLCanvasElement>(null)
  const reduce=useReducedMotion()
  useEffect(()=>{ void db.preferences.get('primary').then(p=>setOptions(o=>({...o,name:p?.displayName ?? ''}))) },[])
  useEffect(()=>{
    let active=true
    void loadPosterData(category,sessionId,exerciseId).then(result=>{
      if (!active) return
      setData(result.data);setLoadedKey(requestKey);setReady(false);setNotice('')
      setChoices({exercises:result.exercises,sessions:result.sessions})
      setOptions(o=>({...o,selected:result.data.metrics.slice(0,6).map(m=>m.id)}))
    }).catch(()=>{if(active)setNotice('Unable to read local workout data. Please refresh and try again.')})
    return ()=>{active=false}
  },[category,sessionId,exerciseId,requestKey])
  const select=(next:ShareCategory, extra?:Record<string,string>)=>setParams({category:next,...extra})
  const onReady=useCallback((value:boolean)=>setReady(value),[])
  const posterOptions=useMemo(()=>options,[options])
  const exportImage=async (share:boolean)=>{
    if (!canvasRef.current || !ready || loadedKey!==requestKey || busy) return
    setBusy(true);setNotice('')
    try {
      const blob=await posterBlob(canvasRef.current)
      const filename=`unrack-${category}-${options.template}-${options.ratio}.png`
      if (share) {
        if (await sharePoster(blob,filename)) return
        setNotice('Image sharing is unavailable in this browser. Use Save Image to download the PNG.')
      } else { savePoster(blob,filename);setNotice('PNG prepared for download.') }
    } catch(error) {
      if (!(error instanceof DOMException && error.name==='AbortError')) setNotice('Could not share or export the image. Try Save Image.')
    } finally {setBusy(false)}
  }
  return <div className="app-page">
    <header className="app-header"><Link className="app-wordmark" to="/">UNRACK</Link><span className="app-date">SHARE STUDIO</span></header>
    <main className="share-studio">
      <Link className="studio-back" to="/progress">← Progress</Link>
      <p className="eyebrow">UNRACK / CREATIVE STUDIO</p><h1>Share Studio.</h1>
      <p className="studio-intro">Turn your recorded training into a personalized poster.</p>
      <div className="studio-layout">
        <section className="studio-preview" aria-label="Live poster preview">
          <div className="studio-preview-label"><span>LIVE PREVIEW</span><span>{options.ratio.toUpperCase()}</span></div>
          {data && loadedKey===requestKey ? <ProgressPoster data={data} options={posterOptions} canvasRef={canvasRef} onReady={onReady}/> :
            <div className="studio-loading" role="status">{notice || 'Loading local progress…'}</div>}
          {data?.empty && <p className="studio-empty">{data.empty}</p>}
          <div className="studio-export">
            <motion.button className="studio-primary" whileTap={reduce ? undefined : {scale:.98}} disabled={!ready || loadedKey!==requestKey || busy || Boolean(data?.empty)}
              onClick={()=>void exportImage(true)}><Share2 size={18}/> {busy ? 'Preparing…' : 'Share image'}</motion.button>
            <motion.button whileTap={reduce ? undefined : {scale:.98}} disabled={!ready || loadedKey!==requestKey || busy || Boolean(data?.empty)}
              onClick={()=>void exportImage(false)}><Download size={18}/> Save image</motion.button>
          </div>
          <p className="studio-notice" role="status">{notice}</p>
        </section>
        <div className="studio-controls">
          <section className="studio-control-section"><h2>Share category</h2>
            <div className="studio-category-options">{shareCategories.map(c=><button key={c} aria-pressed={category===c} onClick={()=>select(c)}>{categoryLabels[c]}</button>)}</div>
            {category==='workout' && choices.sessions.length>0 && <label className="studio-field">Workout
              <select value={sessionId ?? ''} onChange={e=>select(category,e.target.value ? {session:e.target.value} : {})}>
                <option value="">Today's workout</option>{choices.sessions.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
              </select></label>}
            {(category==='exercise' || category==='records') && choices.exercises.length>0 && <label className="studio-field">Exercise
              <select value={exerciseId ?? ''} onChange={e=>select(category,e.target.value ? {exercise:e.target.value} : {})}>
                <option value="">{category==='records' ? 'Latest record' : 'First recorded exercise'}</option>
                {choices.exercises.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
              </select></label>}
          </section>
          <section className="studio-control-section"><h2>Signature templates</h2>
            <ShareTemplateCarousel value={options.template} onChange={template=>setOptions(o=>({...o,template}))}/>
          </section>
          {data && <PosterCustomization data={data} options={options} onChange={setOptions}/>}
          <PosterPhotoEditor photo={options.photo} onChange={photo=>setOptions(o=>({...o,photo}))}/>
        </div>
      </div>
    </main><AppNavigation/>
  </div>
}
