import type { PosterData } from './posterData'
import { dimensions, type PosterOptions, type PosterRatio } from './posterRenderer'

export function PosterCustomization({ data, options, onChange }: { data:PosterData; options:PosterOptions; onChange:(options:PosterOptions)=>void }) {
  const update=(patch:Partial<PosterOptions>)=>onChange({...options,...patch})
  return <>
    <section className="studio-control-section"><h3>Format</h3><div className="studio-segments">
      {(Object.keys(dimensions) as PosterRatio[]).map(r=><button key={r} type="button" aria-pressed={options.ratio===r}
        onClick={()=>update({ratio:r})}>{dimensions[r].label}</button>)}
    </div></section>
    <section className="studio-control-section"><h3>Content</h3>
      {data.metrics.length > 0 && <p>Select up to six statistics.</p>}
      <div className="studio-checks">
        {data.metrics.map(m=><label key={m.id}><input type="checkbox" checked={options.selected.includes(m.id)}
          disabled={!options.selected.includes(m.id) && options.selected.length >= 6}
          onChange={e=>update({selected:e.target.checked ? [...options.selected,m.id] : options.selected.filter(id=>id!==m.id)})}/>{m.label}</label>)}
        <label><input type="checkbox" checked={options.showName} onChange={e=>update({showName:e.target.checked})}/> Show name</label>
        <label><input type="checkbox" checked={options.showDate} onChange={e=>update({showDate:e.target.checked})}/> Show date</label>
      </div>
      {options.showName && <label className="studio-field">Name<input maxLength={45} value={options.name} onChange={e=>update({name:e.target.value})}/></label>}
      <label className="studio-field">Optional headline<input maxLength={65} placeholder="Add your own headline" value={options.headline}
        onChange={e=>update({headline:e.target.value})}/></label>
    </section>
  </>
}
