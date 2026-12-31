// Who can play. Rook is built in, from the scene pack. Each other person is
// a module and a model of their own (see scripts/person.py), fetched only
// when chosen, so the game loads no more for Rook than before. `picture` is
// their portrait, painted by the game itself (head and shoulders), and
// `credit` records the original model author for the character picker.
const availablePacks = typeof __PEOPLE__ === 'undefined' ? null : __PEOPLE__
export const people = [
  {id:'rook', picture:new URL('../../../art/people/rook.webp',import.meta.url).href, name:'Rook', outfit:'tide'},
  {id:'tam', picture:new URL('../../../art/people/tam.webp',import.meta.url).href, name:'Tam', outfit:'tide', look:()=>import('./tam.js').then(m=>m.look)},
  {id:'nia', picture:new URL('../../../art/people/nia.webp',import.meta.url).href, name:'Nia', outfit:'chalk', look:()=>import('./nia.js').then(m=>m.look)},
  {id:'kai', picture:new URL('../../../art/people/kai.webp',import.meta.url).href, name:'Kai', outfit:'moss', look:()=>import('./kai.js').then(m=>m.look)},
  {id:'spider-gwen', picture:new URL('../../../art/people/spider-gwen.svg',import.meta.url).href, name:'Spider-Gwen', outfit:'chalk', credit:'Extraído por SmileyWorld · Marvel Future Fight', source:'https://assetsrip.com/mobile/marvel-future-fight/spider-gwen-across-the-spider-verse/'},
  {id:'miles-spiderverse', picture:new URL('../../../art/people/miles-spiderverse.png',import.meta.url).href, name:'Miles Morales', outfit:'dusk', credit:'CVRxEarth', source:'https://sketchfab.com/3d-models/miles-morales-across-the-spider-verse-e07f49a8eb2e45adb0946d8c243a17ad'},
  {id:'spider-man-2099', picture:new URL('../../../art/people/spider-man-2099.svg',import.meta.url).href, name:'Spider-Man 2099', outfit:'dusk', credit:'Extraído por Gothic_Luigi · Marvel Future Fight', source:'https://assetsrip.com/mobile/marvel-future-fight/spider-man-2099-across-the-spider-verse/'},
  {id:'spider-punk', picture:new URL('../../../art/people/spider-punk.svg',import.meta.url).href, name:'Spider-Punk', outfit:'moss', credit:'CVRxEarth', source:'https://sketchfab.com/3d-models/spider-punk-from-across-the-spider-verse-31b9e56833d34121a9a0012985c6bc09'},
  {id:'spider-noir', picture:new URL('../../../art/people/spider-noir.svg',import.meta.url).href, name:'Spider-Man Noir', outfit:'tide', credit:'Extraído por Gothic_Luigi · Marvel Strike Force', source:'https://assetsrip.com/mobile/marvel-strike-force/spider-man-noir/'},
  {id:'classic-spider', picture:new URL('../../../art/people/classic-spider.png',import.meta.url).href, name:'Spider-Man', outfit:'tide', credit:'1FENIL', source:'https://sketchfab.com/3d-models/spiderman-476522e7076c4763a7e3ca4731e0add9'},
  {id:'spider-woman-atsv', picture:new URL('../../../art/people/spider-woman-atsv.png',import.meta.url).href, name:'Spider-Woman', outfit:'chalk', credit:'vsevideovalera', source:'https://sketchfab.com/3d-models/spider-woman-rigged-4bc51e14eea449c0bb3204256405c995'},
].filter(p => p.id === 'rook' || !availablePacks || Object.hasOwn(availablePacks,p.id))
export const rook = people[0]
export const person = id => people.find(p => p.id === id)
