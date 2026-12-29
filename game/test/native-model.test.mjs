import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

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


test('remove somente a membrana Object_16 e preserva as quatro malhas do rosto', () => {
  assert.match(atelier, /object\.name === 'Object_16'/)
  assert.match(atelier, /position\?\.count === 1483/)
  assert.match(atelier, /object\.skeleton\?\.bones\?\.length === 169/)
  assert.match(atelier, /excluded\.push\(object\)/)
  assert.match(atelier, /for \(const object of excluded\) object\.removeFromParent\(\)/)
  for (const facePart of ['Object_7', 'Object_9', 'Object_11', 'Object_13']) {
    assert.equal(atelier.includes("object.name === '" + facePart + "'"), false)
  }
})

test('reduz a altura do salto manual sem alterar os impulsos do balanço', () => {
  assert.match(motor, /const lift = grip \? \(run \? 18\.5 : 15\.5\) : go \? \(run \? 21 : 18\) : 15\.7/)
  assert.match(motor, /function spring\(quality\)/)
  assert.match(motor, /zip\.launch\(heading,quality\)/)
})
