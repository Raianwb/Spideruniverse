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
