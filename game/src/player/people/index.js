// Who can play. Rook is built in, from the scene pack. Each other person is
// a module and a model of their own (see scripts/person.py), fetched only
// when chosen, so the game loads no more for Rook than before. `picture` is
// their portrait, painted by the game itself (head and shoulders, in their
// own outfit), for the Character panel and its menu entry. `outfit` is the
// one they wear until the player picks another.
const availablePacks = typeof __PEOPLE__ === 'undefined' ? null : __PEOPLE__
export const people = [
  {id:'rook', picture:new URL('../../../art/people/rook.webp',import.meta.url).href, name:'Rook', outfit:'tide'},
  {id:'tam', picture:new URL('../../../art/people/tam.webp',import.meta.url).href, name:'Tam', outfit:'tide', look:()=>import('./tam.js').then(m=>m.look)},
  {id:'nia', picture:new URL('../../../art/people/nia.webp',import.meta.url).href, name:'Nia', outfit:'chalk', look:()=>import('./nia.js').then(m=>m.look)},
  {id:'kai', picture:new URL('../../../art/people/kai.webp',import.meta.url).href, name:'Kai', outfit:'moss', look:()=>import('./kai.js').then(m=>m.look)},
  {id:'miles-spiderverse', picture:new URL('../../../art/people/miles-spiderverse.png',import.meta.url).href, name:'Miles Morales · Spider-Verse', outfit:'dusk'},
  {id:'classic-spider', picture:new URL('../../../art/people/classic-spider.png',import.meta.url).href, name:'Classic Spider-Man', outfit:'tide'},
  {id:'spider-woman-atsv', picture:new URL('../../../art/people/spider-woman-atsv.png',import.meta.url).href, name:'Spider-Woman · ATSV', outfit:'chalk'},
].filter(p => p.id === 'rook' || !availablePacks || Object.hasOwn(availablePacks,p.id))
export const rook = people[0]
export const person = id => people.find(p => p.id === id)
