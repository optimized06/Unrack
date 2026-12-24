import { useEffect, useRef, useState } from 'react'
import type { PosterPhoto } from './posterRenderer'

export function PosterPhotoEditor({ photo, onChange }: { photo:PosterPhoto | null; onChange:(photo:PosterPhoto | null)=>void }) {
  const [error,setError]=useState('')
  const urlRef=useRef<string | null>(null)
  const generation=useRef(0)
  useEffect(()=>()=>{ generation.current++; if(urlRef.current) URL.revokeObjectURL(urlRef.current) },[])
  const load=(file?:File) => {
    if (!file) return
    if (!file.type.startsWith('image/')) { setError('Choose an image file.'); return }
    const current=++generation.current
    const url=URL.createObjectURL(file)
    const image=new Image()
    image.onload=()=>{
      if (current!==generation.current) { URL.revokeObjectURL(url); return }
      if(urlRef.current) URL.revokeObjectURL(urlRef.current)
      urlRef.current=url
      setError('')
      const sample=document.createElement('canvas')
      sample.width=16;sample.height=16
      const ctx=sample.getContext('2d')
      let brightness=0
      if (ctx) {
        ctx.drawImage(image,0,0,16,16)
        const pixels=ctx.getImageData(0,0,16,16).data
        for(let i=0;i<pixels.length;i+=4) brightness+=.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2]
        brightness/=256
      }
      onChange({image,x:0,y:0,zoom:1,overlay:.6,tone:brightness>150 ? 'light' : 'dark',visible:true})
    }
    image.onerror=()=>{ URL.revokeObjectURL(url); setError('This image could not be opened. Try a JPG, PNG or WebP.') }
    image.src=url
  }
  const remove=()=>{ generation.current++; if(urlRef.current) URL.revokeObjectURL(urlRef.current); urlRef.current=null; onChange(null) }
  return <section className="studio-control-section"><h3>Photo</h3>
    <p>Optional. Your image stays on this device.</p>
    <label className="studio-file">{photo ? 'Replace photo' : 'Choose photo'}<input type="file" accept="image/*" onChange={e=>{load(e.target.files?.[0]);e.target.value=''}} /></label>
    {error && <p role="alert">{error}</p>}
    {photo && <div className="studio-photo-controls">
      <label><input type="checkbox" checked={photo.visible} onChange={e=>onChange({...photo,visible:e.target.checked})}/> Show photo</label>
      {([['Zoom','zoom',1,3,.05],['Horizontal position','x',-1,1,.05],['Vertical position','y',-1,1,.05],['Overlay strength','overlay',.35,.9,.05]] as const)
        .map(([label,key,min,max,step])=><label key={key}>{label}<input type="range" min={min} max={max} step={step} value={photo[key]}
          onChange={e=>onChange({...photo,[key]:Number(e.target.value)})}/></label>)}
      <label>Text contrast<select value={photo.tone} onChange={e=>onChange({...photo,tone:e.target.value as 'dark'|'light'})}>
        <option value="dark">Dark overlay / light text</option><option value="light">Light overlay / dark text</option>
      </select></label>
      <button type="button" onClick={remove}>Remove photo</button>
    </div>}
  </section>
}
