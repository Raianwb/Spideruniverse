import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { mergeSpideruniverseParts } from '../src/player/atelier.js'

function part(offset, interleaved = false, indexed = true) {
  const geometry = new T.BufferGeometry()
  const positions = new Float32Array([
    offset, 0, 0,
    offset + 1, 0, 0,
    offset, 1, 0
  ])

  if (interleaved) {
    const data = new T.InterleavedBuffer(positions, 3)
    geometry.setAttribute('position', new T.InterleavedBufferAttribute(data, 3, 0))
  } else {
    geometry.setAttribute('position', new T.BufferAttribute(positions, 3))
  }

  geometry.setAttribute('normal', new T.Float32BufferAttribute([
    0, 0, 1, 0, 0, 1, 0, 0, 1
  ], 3))
  geometry.setAttribute('skinIndex', new T.Uint16BufferAttribute([
    0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0
  ], 4))
  geometry.setAttribute('skinWeight', new T.Float32BufferAttribute([
    1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0
  ], 4))

  if (indexed) geometry.setIndex([0, 1, 2])
  return geometry
}

test('combina partes indexadas e preserva pesos do esqueleto', () => {
  const a = part(0)
  const b = part(2, true)
  const result = mergeSpideruniverseParts([a, b])

  assert.equal(result.getAttribute('position').count, 6)
  assert.equal(result.getAttribute('skinIndex').count, 6)
  assert.equal(result.getAttribute('skinWeight').count, 6)
  assert.equal(result.index.count, 6)
  assert.deepEqual(
    Array.from(result.index.array),
    [0, 1, 2, 3, 4, 5]
  )
  assert.equal(result.getAttribute('position').getX(3), 2)
})

test('suporta combinação de partes indexadas e não indexadas', () => {
  const a = part(0, false, true)
  const b = part(2, false, false)
  const result = mergeSpideruniverseParts([a, b])

  assert.equal(result.getAttribute('position').count, 6)
  assert.equal(result.index.count, 6)
})

test('informa qual parte não possui POSITION', () => {
  const invalid = new T.BufferGeometry()
  assert.throws(
    () => mergeSpideruniverseParts([invalid]),
    /Parte 1 sem POSITION válido/
  )
})
