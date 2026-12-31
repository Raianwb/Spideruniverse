import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'

const menu = readFileSync(new URL('../src/game/input/menu.js', import.meta.url), 'utf8')
const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
const outfits = readFileSync(new URL('../src/game/input/outfits.js', import.meta.url), 'utf8')
const people = readFileSync(new URL('../src/player/people/index.js', import.meta.url), 'utf8')
const attribution = readFileSync(new URL('../models/ATTRIBUTION.md', import.meta.url), 'utf8')
const workflow = readFileSync(new URL('../../.github/workflows/build-apk.yml', import.meta.url), 'utf8')

test('the Spider-Verse panel is reachable from the offline pause menu', () => {
  assert.ok(menu.includes("tile('characters','Spider-Verse','spider')"))
  assert.ok(main.includes("ui.menu.offer(character,'characters')"))
  assert.ok(outfits.includes('outfit-title">Spider-Verse'))
  assert.ok(outfits.includes("label:'Characters'"))
  assert.ok(!menu.includes("tile('entry','Account'"))
})

test('the character entry has the Spider-Verse visual gateway and accessible label', () => {
  assert.ok(menu.includes('spider-portal'))
  assert.ok(menu.includes('aria-haspopup="dialog"'))
  assert.ok(menu.includes('spiderMark'))
  assert.ok(outfits.includes('Choose your hero'))
})

test('the seven requested character entries show the original model credits', () => {
  const ids = ['spider-gwen','miles-spiderverse','spider-man-2099','spider-punk','spider-noir','classic-spider','spider-woman-atsv']
  const authors = ['GekWyd','J.azali','CVRxEarth','sentientshoebox','1FENIL','vsevideovalera']
  for (const id of ids) assert.ok(people.includes("id:'" + id + "'"), id + ' must be registered')
  for (const author of authors) {
    assert.ok(people.includes("credit:'" + author + "'"), author + ' must be assigned to a character')
    assert.ok(attribution.includes(author), author + ' must be credited in ATTRIBUTION.md')
  }
  assert.ok(outfits.includes('Model by ${p.credit}'), 'the author byline must render in the character picker')
})

test('the offline APK build downloads and stages the four additional models', () => {
  assert.ok(workflow.includes('SKETCHFAB_ACCESS_TOKEN'))
  assert.ok(workflow.includes('contents: write'))
  assert.ok(workflow.includes('git -C .. push origin'))
  for (const id of ['spider-gwen','spider-man-2099','spider-punk','spider-noir']) {
    assert.ok(workflow.includes(id), id + ' must be staged for the offline pack')
  }
})
