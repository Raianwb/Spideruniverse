import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { isSpideruniverseFaceMesh, isSpideruniverseWebWing, setSpideruniverseFaceDoubleSided, spideruniverseFaceNodeName } from '../src/player/atelier.js'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const player = read('../src/player/index.js')
const main = read('../src/main.js')

test('o jogador padrão usa a malha original do Miles Morales', () => {
  assert.match(player, /const nativeModel = !look \|\| Object\.keys\(look\)\.length === 0/)
  assert.match(player, /const actor = nativeModel\s*\? table\.source\s*:/)
  assert.match(player, /actor\.name = 'MilesMorales'/)
  assert.match(player, /if \(nativeModel\) \{ worn = set; return \}/)
})

test('falhas no loop de frames são exibidas sem repetição infinita', () => {
  const start = main.indexOf('  function paint(now)')
  const end = main.indexOf('  requestAnimationFrame(paint)\n}', start)
  assert.ok(start >= 0 && end > start)
  const paint = main.slice(start, end)
  assert.match(paint, /try\s*\{/)
  assert.match(paint, /catch\s*\(error\)/)
  assert.match(paint, /frameError = true/)
  assert.match(paint, /failed\(/)
})


const rig = read('../src/player/rig.js')
const acrobat = read('../src/player/acrobat.js')
const render = read('../src/render/index.js')
const motor = read('../src/game/motor.js')
const atelier = read('../src/player/atelier.js')

test('o rig reconhece a quarta falange exigida pelo solver acrobático', () => {
  assert.match(rig, /\(\[1234\]\)/)
  assert.match(rig, /finger\[3\] === '4'/)
  assert.match(rig, /_end_\$\{side\}/)
  assert.match(acrobat, /joints\[name\];joint\?\.parent/)
  assert.match(acrobat, /middle_end/)
})

test('a leitura do pai do personagem não quebra quando o topo do rig falta', () => {
  assert.match(player, /bones\.find\(b => b && !b\.parent\?\.isBone\) \?\? bones\.find\(Boolean\)/)
  assert.match(player, /parent\?\.matrixWorld/)
  assert.match(player, /new T\.Matrix4\(\)/)
})

test('o modelo PBR recebe luz ambiente e direcional na cena', () => {
  assert.match(render, /new T\.HemisphereLight/)
  assert.match(render, /new T\.DirectionalLight/)
  assert.match(render, /characterKey\.position\.copy\(u\.sun\.value\)/)
})

test('a velocidade padrão foi reduzida e a corrida continua disponível', () => {
  assert.ok(motor.includes("PHYSICS_VERSION = '3.0'"))
  assert.match(motor, /input\.walk \? 2\.0 : input\.run \? 17\.4 : 3\.2/)
})


test('o movimento dos pedestres usa swing e não uma variável global inexistente', () => {
  const sidewalkPose = read('../src/world/sidewalk/pose.js')
  assert.match(sidewalkPose, /turn=s\*\(\.446-\.14\*swing-\.117\*manner\)/)
  assert.doesNotMatch(sidewalkPose, /\bspideruniverse\b/)
})

test('o Miles nativo não usa a sombra simplificada que pode gerar uma silhueta externa', () => {
  assert.match(player, /actor\.castShadow = !nativeModel/)
  assert.match(player, /if \(!nativeModel\) figureShadows\.add\(actor\)/)
})


test('identifica a membrana pelo nome efetivo da malha e pelo nó pai', () => {
  assert.match(atelier, /meshName === 'Object_5'/)
  assert.match(atelier, /nodeName === 'Object_16'/)
  assert.match(atelier, /position\?\.count === 1483/)
  assert.match(atelier, /object\?\.skeleton\?\.bones\?\.length === 169/)

  const wing = {
    name: 'Object_5',
    parent: {name:'Object_16'},
    geometry: {getAttribute: () => ({count:1483})},
    skeleton: {bones:Array(169)}
  }
  assert.equal(isSpideruniverseWebWing(wing), true)

  const nodeNamedWing = {
    name: 'Object_16',
    parent: {name:'Scene'},
    geometry: {getAttribute: () => ({count:1483})},
    skeleton: {bones:Array(169)}
  }
  assert.equal(isSpideruniverseWebWing(nodeNamedWing), true)
  assert.match(atelier, /excluded\.push\(object\)/)
  assert.match(atelier, /for \(const object of excluded\) object\.removeFromParent\(\)/)
})

test('preserva as duas malhas brancas das lentes do Miles', () => {
  for (const [name,parentName] of [['Object_1','Object_9'],['Object_3','Object_13']]) {
    const whiteLens = {
      name,
      parent: {name:parentName},
      geometry: {getAttribute: () => ({count:221})},
      skeleton: {bones:Array(169)}
    }
    assert.equal(isSpideruniverseWebWing(whiteLens), false,
      `${name} deve permanecer como lente branca`)
  }
})


test('identifica as quatro peças faciais pelos nomes reais de nó e malha do GLTF', () => {
  const pairs = [
    ['Object_7','Object_0'],
    ['Object_9','Object_1'],
    ['Object_11','Object_2'],
    ['Object_13','Object_3']
  ]
  for (const [nodeName,meshName] of pairs) {
    const loaded = {name:nodeName,geometry:{name:meshName}}
    assert.equal(spideruniverseFaceNodeName(loaded),nodeName)
    assert.equal(isSpideruniverseFaceMesh(loaded),true)
    // Three.js r180 sets Object3D.name from the glTF node name.
    assert.equal(isSpideruniverseFaceMesh({name:nodeName}),true,
      'nome real do nó GLTF '+nodeName)
    assert.equal(isSpideruniverseFaceMesh({name:meshName}),true,
      'fallback pelo nome da geometria '+meshName)
  }
  for (const name of ['Object_4','Object_5','MilesMorales']) {
    assert.equal(isSpideruniverseFaceMesh({name,geometry:{name}}),false)
  }
  assert.match(atelier, /const faceMeshes = \[\]/)
  assert.match(atelier, /faceMeshes\.map\(spideruniverseFaceNodeName\)/)
  assert.match(atelier, /const missingFaceMeshes = \['Object_7','Object_9','Object_11','Object_13'\]/)
  assert.match(atelier, /if \(isSpideruniverseFaceMesh\(object\)\) \{\s*faceMeshes\.push\(object\)/)
  assert.match(atelier, /const rigMeshes = \[\.\.\.meshes, \.\.\.faceMeshes\]/)
  assert.match(atelier, /if \(meshes\.length === 1\) return source/)
  assert.match(atelier, /face pieces remain separate siblings under asset\.scene/i)
})

test('as peças faciais usam renderização DoubleSide como no Sketchfab', () => {
  const front = {side:T.FrontSide,needsUpdate:false}
  const back = {side:T.BackSide,needsUpdate:false}
  const object = {material:[front,back]}
  assert.equal(setSpideruniverseFaceDoubleSided(object),2)
  assert.equal(front.side,T.DoubleSide)
  assert.equal(back.side,T.DoubleSide)
  assert.equal(front.needsUpdate,true)
  assert.equal(back.needsUpdate,true)
})
