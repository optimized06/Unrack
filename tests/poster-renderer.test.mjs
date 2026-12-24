import test from 'node:test'
import assert from 'node:assert/strict'
import { dimensions, renderPoster, templates } from '../src/share/posterRenderer.ts'

function fakeCanvas() {
  const calls=[]
  const context=new Proxy({
    measureText: text=>({width:text.length*18}),
    createRadialGradient: ()=>({addColorStop(){}}),
    fillText: (...args)=>calls.push(['text',...args]),
    stroke: ()=>calls.push(['stroke']),
  }, {get(target,key) { return key in target ? target[key] : ()=>{} }, set(target,key,value) { target[key]=value;return true }})
  return {width:0,height:0,calls,getContext:()=>context}
}
const data={
  category:'week',title:'Weekly recap',subtitle:'Weekly recap',date:'15 Jan 2026',
  metrics:[{id:'workouts',label:'Workouts',value:'3'},{id:'volume',label:'Volume',value:'1,200 kg'}],
  chart:[100,200,150],chartLabel:'Session volume · kg',
}
for (const template of templates) for (const [ratio,size] of Object.entries(dimensions)) {
  test(`${template.id} / ${ratio} renders at export resolution`,()=>{
    const canvas=fakeCanvas()
    renderPoster(canvas,data,{template:template.id,ratio,showName:false,name:'',showDate:true,
      headline:'',selected:['workouts','volume'],photo:null})
    assert.equal(canvas.width,size.width)
    assert.equal(canvas.height,size.height)
    assert.ok(canvas.calls.some(c=>c[0]==='text' && c[1]==='WEEKLY RECAP'))
    assert.ok(canvas.calls.some(c=>c[0]==='stroke'))
  })
}
test('empty data does not invent metrics',()=>{
  const canvas=fakeCanvas()
  renderPoster(canvas,{...data,metrics:[],chart:[],empty:'No data'},
    {template:'volt',ratio:'square',showName:false,name:'',showDate:false,headline:'',selected:[],photo:null})
  assert.ok(canvas.calls.some(c=>c[1]==='No recorded data yet'))
  assert.ok(!canvas.calls.some(c=>c[1]==='1,200 KG'))
})
