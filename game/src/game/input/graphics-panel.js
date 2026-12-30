// A dedicated graphics page for the pause menu. It changes the existing
// quality governor rather than creating a second, disconnected settings state.
import { head, icon } from './ink.js'

const MODES = [
  {id:'auto',name:'Auto',detail:'Adapts rendering to the phone and scene.',glyph:'gauge'},
  {id:'high',name:'High',detail:'Requests the highest available visual quality.',glyph:'sun'},
  {id:'low',name:'Low',detail:'Uses the lighter rendering preset.',glyph:'moon'}
]

function markup(mode,direct) {
  return head('graphics-title','Graphics',direct) +
    `<section class="graphics-page" aria-labelledby="graphics-title">
      <p class="lead">Choose how Spideruniverse renders on this device.</p>
      <div class="graphics-modes" role="group" aria-label="Graphics quality">
        ${MODES.map(item=>`
          <button type="button" class="graphics-mode" data-quality="${item.id}" aria-pressed="${mode===item.id}">
            <span class="glyph">${icon(item.glyph)}</span>
            <span class="copy"><strong>${item.name}</strong><small>${item.detail}</small></span>
            <span class="state" aria-hidden="true">${mode===item.id?'✓':''}</span>
          </button>`).join('')}
      </div>
      <p class="note">Textures and model detail are kept bundled at their original resolution. Auto adjusts render workload, not texture files.</p>
    </section>`
}

export function graphicsPanel({mode=()=> 'auto',select=()=>false}={}) {
  const node=document.createElement('div')
  node.className='graphics-page-wrap'
  let back=()=>{},close=()=>{}
  function paint() {
    const current=mode()
    for(const button of node.querySelectorAll('[data-quality]')) {
      const selected=button.dataset.quality===current
      button.setAttribute('aria-pressed',String(selected))
      const state=button.querySelector('.state')
      if(state)state.textContent=selected?'✓':''
    }
  }
  node.addEventListener('click',event=>{
    const button=event.target.closest('button')
    if(!button)return
    if(button.dataset.act==='back')return back()
    if(button.dataset.act==='close')return close()
    if(button.dataset.quality) {
      select(button.dataset.quality)
      paint()
    }
  })
  return {
    label:'Graphics',
    open(panel,done,from='menu',shut=done) {
      back=done
      close=shut
      node.innerHTML=markup(mode(),from==='play')
      panel.append(node)
      paint()
      node.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})
    }
  }
}
