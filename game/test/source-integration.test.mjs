import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Buffer } from 'node:buffer'
import { spideruniverseRigName } from '../src/player/rig.js'
import { validatePersonDescriptor } from '../scripts/person-validation.mjs'

test('Spider-Woman ATSV finger and toe bones map to Spideruniverse sockets', () => {
  assert.equal(spideruniverseRigName('f_index.01.L_5'), 'index_01_l')
  assert.equal(spideruniverseRigName('thumb.02.R_30'), 'thumb_02_r')
  assert.equal(spideruniverseRigName('f_middle.03.L_10'), 'middle_03_l')
  assert.equal(spideruniverseRigName('toe.L_56'), 'ball_l')
  assert.equal(spideruniverseRigName('toe.R_62'), 'ball_r')
})

test('Marvel Future Fight Bip001 bones map to the Spideruniverse hand rig', () => {
  assert.equal(spideruniverseRigName('Bip001'), 'root')
  assert.equal(spideruniverseRigName('Bip001 Pelvis'), 'hip')
  assert.equal(spideruniverseRigName('Bip001 L Clavicle'), 'shoulder_l')
  assert.equal(spideruniverseRigName('Bip001 R UpperArm'), 'upperarm_r')
  assert.equal(spideruniverseRigName('Bip001 L Finger0'), 'thumb_01_l')
  assert.equal(spideruniverseRigName('Bip001 L Finger01'), 'thumb_02_l')
  assert.equal(spideruniverseRigName('Bip001 L Finger01_end'), 'thumb_03_l')
  assert.equal(spideruniverseRigName('Bip001 R Finger41_end'), 'pinky_03_r')
  assert.equal(spideruniverseRigName('Bip001 R Toe0'), 'ball_r')
})

test('Marvel Strike Force Noir root and toe names map correctly', () => {
  assert.equal(spideruniverseRigName('Char_SpidermanNoir_Mesh_PREFAB'), 'root')
  assert.equal(spideruniverseRigName('mixamorig:LeftToes'), 'ball_l')
  assert.equal(spideruniverseRigName('mixamorig:RightToes'), 'ball_r')
})

test('wrist sockets are sampled only after the current player pose updates world matrices', async () => {
  const source = await readFile(new URL('../src/player/index.js', import.meta.url), 'utf8')
  const update = source.indexOf('root.updateMatrixWorld(true)', source.indexOf('function update('))
  const wristRead = source.indexOf('bone.matrixWorld', source.indexOf('function update('))
  assert.ok(update >= 0, 'world-matrix refresh must exist in player.update')
  assert.ok(wristRead > update, 'world-matrix refresh must precede wrist outlet sampling')
})

test('person validation accepts multiple meshes without textures or meshopt', () => {
  const descriptor = {
    meshes: [
      {primitives: [{attributes: {JOINTS_0: 0, WEIGHTS_0: 1}}]},
      {primitives: [{attributes: {JOINTS_0: 2, WEIGHTS_0: 3}}]}
    ],
    skins: [{joints: [0]}],
    nodes: [{name: 'root'}, {mesh: 0, skin: 0}],
    buffers: [{byteLength: 64}]
  }
  assert.deepEqual(validatePersonDescriptor(descriptor), {valid: true, errors: []})
})

test('person validation rejects meshes without skinning attributes', () => {
  const descriptor = {
    meshes: [{primitives: [{attributes: {POSITION: 0}}]}],
    skins: [{joints: [0]}],
    nodes: [{name: 'root'}, {mesh: 0, skin: 0}]
  }
  assert.equal(validatePersonDescriptor(descriptor).valid, false)
})

test('person packer delegates validation to the shared validator', async () => {
  const source = await readFile(new URL('../scripts/pack.mjs', import.meta.url), 'utf8')
  const peopleSection = source.slice(source.indexOf('async function people()'))
  assert.ok(peopleSection.length > 0, 'person packer section must exist')
  assert.match(peopleSection, /validatePersonDescriptor\(descriptor\)/)
  assert.doesNotMatch(peopleSection, /!descriptor\.images\?\.length/)
  assert.doesNotMatch(peopleSection, /EXT_meshopt_compression/)
})


test('imported character GLBs expose the required Spideruniverse rig', async () => {
  const required = [
    'hip','spine_01','spine_02','spine_03','neck','head',
    'shoulder_l','upperarm_l','lowerarm_l','hand_l',
    'shoulder_r','upperarm_r','lowerarm_r','hand_r',
    'upperleg_l','lowerleg_l','foot_l','ball_l',
    'upperleg_r','lowerleg_r','foot_r','ball_r',
    ...['thumb','index','middle','ring','pinky'].flatMap(name =>
      ['l','r'].flatMap(side => [1,2,3].map(n => `${name}_0${n}_${side}`)))
  ]
  const optional = new Set(['spider-punk'])
  const requiredModels = ['miles-spiderverse','classic-spider','spider-woman-atsv','spider-gwen','spider-man-2099','spider-noir']
  for (const id of [...requiredModels, ...optional]) {
    let bytes
    try {
      bytes = await readFile(new URL(`../models/people/${id}.glb`, import.meta.url))
    } catch (error) {
      if (optional.has(id) && error.code === 'ENOENT') continue
      throw error
    }
    assert.equal(bytes.toString('ascii', 0, 4), 'glTF', `${id} must be a GLB`)
    const jsonLength = bytes.readUInt32LE(12)
    const descriptor = JSON.parse(bytes.toString('utf8', 20, 20 + jsonLength))
    assert.equal(descriptor.skins?.length, 1, `${id} must have one shared skeleton`)
    assert.ok(descriptor.meshes?.length >= 1, `${id} must have renderable meshes`)
    assert.equal(descriptor.animations?.length ?? 0, 0, `${id} must not embed clips in a person pack`)
    if (['spider-gwen','spider-man-2099','spider-noir'].includes(id)) {
      assert.ok((descriptor.images ?? []).length > 0, `${id} must retain its source textures`)
      assert.ok(descriptor.images.every(image => Number.isInteger(image.bufferView) && image.mimeType), `${id} textures must be embedded in the GLB`)
      assert.ok((descriptor.textures ?? []).length > 0, `${id} must retain texture bindings`)
    }
    const inverseBind = descriptor.accessors?.[descriptor.skins[0].inverseBindMatrices]
    assert.equal(inverseBind?.count, descriptor.skins[0].joints.length, `${id} inverse bind matrices must match its joints`)
    const mapped = new Set(descriptor.skins[0].joints.map(index =>
      spideruniverseRigName(descriptor.nodes[index]?.name ?? '')
    ))
    const missing = required.filter(name => !mapped.has(name))
    assert.deepEqual(missing, [], `${id} is missing canonical joints`)
  }
})


test('character packer includes hyphenated Spider-Verse model ids', async () => {
  const source = await readFile(new URL('../scripts/pack.mjs', import.meta.url), 'utf8')
  const start = source.indexOf('filter(f=>/')
  const end = source.indexOf('/.test(f)', start + 11)
  assert.ok(start >= 0 && end > start, 'GLB filename filter must exist')
  const pattern = new RegExp(source.slice(start + 11, end))
  for (const id of ['spider-gwen','miles-spiderverse','spider-man-2099','spider-punk','spider-noir','classic-spider','spider-woman-atsv']) {
    assert.ok(pattern.test(id + '.glb'), id + ' must be packed')
  }
})
