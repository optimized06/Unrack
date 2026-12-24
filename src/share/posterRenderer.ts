import type { PosterData } from './posterData'

export type PosterTemplate = 'volt' | 'midnight' | 'editorial'
export type PosterRatio = 'story' | 'portrait' | 'square'
export const dimensions: Record<PosterRatio, {width:number; height:number; label:string}> = {
  story:{ width:1080, height:1920, label:'Story · 9:16' },
  portrait:{ width:1080, height:1350, label:'Portrait · 4:5' },
  square:{ width:1080, height:1080, label:'Square · 1:1' },
}
export const templates: Array<{id:PosterTemplate; name:string; description:string; color:string}> = [
  { id:'volt', name:'VOLT', description:'Lime / athletic', color:'#D4FA52' },
  { id:'midnight', name:'MIDNIGHT', description:'Graphite / precision', color:'#17191A' },
  { id:'editorial', name:'EDITORIAL', description:'Ivory / print', color:'#F2EFE5' },
]
export type PosterPhoto = { image:HTMLImageElement; x:number; y:number; zoom:number; overlay:number; tone:'dark'|'light'; visible:boolean }
export type PosterOptions = {
  template:PosterTemplate; ratio:PosterRatio; showName:boolean; name:string; showDate:boolean;
  headline:string; selected:string[]; photo:PosterPhoto | null
}

const display = '"Barlow Condensed", Impact, "Arial Narrow", sans-serif'
const body = '"General Sans", Arial, sans-serif'
function fit(ctx: CanvasRenderingContext2D, value:string, size:number, width:number, family:string, weight:number) {
  let n = size
  while (n > 18) {
    ctx.font = `${weight} ${n}px ${family}`
    if (ctx.measureText(value).width <= width) break
    n -= 2
  }
  return n
}
function line(ctx:CanvasRenderingContext2D, x:number, y:number, x2:number, y2:number, color:string, width=2) {
  ctx.strokeStyle=color; ctx.lineWidth=width; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x2,y2); ctx.stroke()
}
function photoBackground(ctx:CanvasRenderingContext2D, photo:PosterPhoto, w:number, h:number) {
  const image = photo.image
  const scale = Math.max(w/image.naturalWidth, h/image.naturalHeight) * photo.zoom
  const iw=image.naturalWidth*scale, ih=image.naturalHeight*scale
  const x=(w-iw)/2 + photo.x * (iw-w)/2, y=(h-ih)/2 + photo.y * (ih-h)/2
  ctx.drawImage(image,x,y,iw,ih)
  ctx.fillStyle=photo.tone === 'dark' ? `rgba(0,0,0,${photo.overlay})` : `rgba(255,255,255,${photo.overlay})`
  ctx.fillRect(0,0,w,h)
}

// Preview and export use the same renderer at the final pixel dimensions.
export function renderPoster(canvas:HTMLCanvasElement, data:PosterData, options:PosterOptions, progress=1) {
  const { width:w, height:h } = dimensions[options.ratio]
  const scale=progress < 1 ? .5 : 1
  canvas.width=w*scale; canvas.height=h*scale
  const ctx=canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is unavailable.')
  ctx.setTransform(scale,0,0,scale,0,0)
  const volt=options.template === 'volt', midnight=options.template === 'midnight'
  const paper=volt ? '#D4FA52' : midnight ? '#111314' : '#F2EFE5'
  const photo=options.photo?.visible ? options.photo : null
  const ink=photo ? photo.tone === 'dark' ? '#FFFFFF' : '#111111' : midnight ? '#FAFAFA' : '#111111'
  const accent=midnight && !photo ? '#D4FA52' : ink
  const muted=photo ? ink : midnight ? '#B6BAB7' : '#343732'
  ctx.fillStyle=paper; ctx.fillRect(0,0,w,h)
  if (photo) photoBackground(ctx,photo,w,h)
  else if (midnight) {
    const glow=ctx.createRadialGradient(w*.9,h*.18,0,w*.9,h*.18,w*.9)
    glow.addColorStop(0,'#333839'); glow.addColorStop(1,paper); ctx.fillStyle=glow; ctx.fillRect(0,0,w,h)
    for(let y=0;y<h;y+=8) line(ctx,0,y,w,y,'rgba(255,255,255,.018)',1)
  } else if (volt) {
    ctx.fillStyle='rgba(0,0,0,.045)'
    ctx.beginPath();ctx.moveTo(w*.66,0);ctx.lineTo(w,0);ctx.lineTo(w,h*.48);ctx.lineTo(w*.38,h*.62);ctx.closePath();ctx.fill()
    for(let i=0;i<7;i++) line(ctx,w*.72+i*22,0,w*.25+i*22,h*.52,'rgba(0,0,0,.08)',2)
  } else if (!photo) {
    line(ctx,72,h*.16,w-72,h*.16,'rgba(21,21,21,.24)',1)
  }
  const pad=72, right=w-pad
  ctx.textBaseline='alphabetic'; ctx.fillStyle=ink; ctx.font=`800 34px ${body}`; ctx.fillText('UNRACK',pad,94)
  ctx.textAlign='right'; ctx.font=`700 19px ${body}`; ctx.fillText('EARN EVERY REP.',right,94);ctx.textAlign='left'
  line(ctx,pad,120,right,120,ink,2)
  const top=options.template === 'editorial' ? h*.24 : midnight ? h*.21 : h*.19
  ctx.fillStyle=accent; ctx.font=`700 24px ${body}`
  ctx.fillText(data.subtitle.toUpperCase(),pad,top, w-pad*2)
  const titleY=top+90
  ctx.fillStyle=ink
  fit(ctx,data.title.toUpperCase(),volt ? 96 : midnight ? 72 : 86,right-pad,display,800)
  ctx.fillText(data.title.toUpperCase(),pad,titleY,right-pad)
  if (options.showDate || options.showName) {
    ctx.fillStyle=muted;ctx.font=`600 24px ${body}`
    ctx.fillText([options.showName ? options.name : '',options.showDate ? data.date : ''].filter(Boolean).join('  /  '),pad,titleY+45,right-pad)
  }
  const metrics=data.metrics.filter(m=>options.selected.includes(m.id)).slice(0,6)
  let y=titleY+90
  if (!metrics.length) {
    ctx.fillStyle=muted;ctx.font=`500 28px ${body}`
    ctx.fillText(data.empty ? 'No recorded data yet' : 'No statistics selected',pad,y+36,right-pad)
    y+=70
  } else {
    const hero=metrics[0]
    line(ctx,pad,y,right,y,ink,2)
    ctx.fillStyle=muted;ctx.font=`700 22px ${body}`;ctx.fillText(hero.label.toUpperCase(),pad,y+39)
    ctx.fillStyle=accent
    const heroSize=fit(ctx,hero.value.toUpperCase(),Math.min(154,h*.12),right-pad,display,800)
    const animatedValue=progress >= 1 ? hero.value : hero.value.replace(/\d[\d,]*(?:\.\d+)?/, match => {
      const n=Number(match.replaceAll(',',''))
      return Number.isFinite(n) ? (n*progress).toLocaleString('en-US',{maximumFractionDigits:1}) : match
    })
    ctx.fillText(animatedValue.toUpperCase(),pad,y+48+heroSize,right-pad)
    y+=65+heroSize
    const rest=metrics.slice(1)
    const chartReserve=data.chart.length > 1 ? h*.13+32 : 0
    const available=h-145-chartReserve-y-14
    const row=Math.min(100,Math.max(48,available / Math.max(1,Math.ceil(rest.length/2))))
    rest.forEach((m,i)=>{
      const col=i%2, rowIndex=Math.floor(i/2), x=pad+col*(w-pad*2)/2, yy=y+rowIndex*row
      line(ctx,x,yy,x+(w-pad*2)/2-12,yy,ink,1)
      ctx.fillStyle=muted;ctx.font=`700 18px ${body}`;ctx.fillText(m.label.toUpperCase(),x,yy+24,(w-pad*2)/2-22)
      ctx.fillStyle=ink;fit(ctx,m.value,36,(w-pad*2)/2-22,body,700);ctx.fillText(m.value,x,yy+58)
    })
    y+=Math.ceil(rest.length/2)*row
  }
  const chartTop=Math.max(y+14,h*.69), chartBottom=h-145
  if (data.chart.length>1 && chartBottom-chartTop>70) {
    ctx.fillStyle=muted;ctx.font=`700 18px ${body}`;ctx.fillText(data.chartLabel.toUpperCase(),pad,chartTop)
    const low=Math.min(...data.chart), high=Math.max(...data.chart), span=high-low || 1
    const topY=chartTop+16
    for(let i=0;i<3;i++) line(ctx,pad,topY+(chartBottom-topY)*i/2,right,topY+(chartBottom-topY)*i/2,midnight&&!photo?'#4B5050':'rgba(100,100,100,.35)',1)
    ctx.save()
    ctx.beginPath();ctx.rect(pad,topY,(right-pad)*progress,chartBottom-topY+2);ctx.clip()
    ctx.beginPath()
    data.chart.forEach((v,i)=>{
      const x=pad+(right-pad)*i/(data.chart.length-1), yy=chartBottom-(v-low)/span*(chartBottom-topY)
      if(i===0)ctx.moveTo(x,yy);else ctx.lineTo(x,yy)
    })
    ctx.strokeStyle=accent;ctx.lineWidth=5;ctx.lineJoin='round';ctx.stroke();ctx.restore()
  }
  if(options.headline) {
    ctx.fillStyle=ink;fit(ctx,options.headline.toUpperCase(),30,right-pad,body,700)
    ctx.fillText(options.headline.toUpperCase(),pad,h-88)
  }
  line(ctx,pad,h-60,right,h-60,ink,2)
  ctx.fillStyle=ink;ctx.font=`700 17px ${body}`;ctx.fillText('UNRACK / TRAINING JOURNAL',pad,h-30)
  ctx.textAlign='right';ctx.fillText('EARN EVERY REP.',right,h-30);ctx.textAlign='left'
}

