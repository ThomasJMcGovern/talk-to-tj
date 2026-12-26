import test from 'node:test'
import assert from 'node:assert/strict'
import { createPlayer, deviceVoice } from './player.mjs'
import { match, reply } from './replies.mjs'

function setup() {
  const frames = []
  const speakers = []
  const timers = new Map()
  let key = 0
  const player = createPlayer({
    draw: state => frames.push(state),
    speak(text, done, fail) {
      const speech = { text, done, fail, cancelled: false }
      speakers.push(speech)
      return () => {
        speech.cancelled = true
        fail() // Some engines fire an error before cancel() returns.
      }
    },
    schedule(task, delay) {
      timers.set(++key, { task, delay })
      return key
    },
    clear(id) { timers.delete(id) }
  })
  function flushWords() {
    for (const [id, { task, delay }] of timers) {
      if (delay >= 1000) continue
      timers.delete(id)
      task()
    }
  }
  return { player, frames, timers, speakers, flushWords, latest: () => frames.at(-1) }
}

test('text is available without access to any voice or microphone', () => {
  const { player, latest, speakers, flushWords } = setup()
  player.start('school')
  assert.equal(latest().busy, true)
  assert.notEqual(latest().text, reply('school').text)
  flushWords()
  assert.equal(latest().text, reply('school').text)
  assert.equal(latest().busy, false)
  assert.equal(speakers.length, 0)
})

test('queued text and speech callbacks cannot revive an interrupted answer', () => {
  const { player, frames, timers, speakers, latest, flushWords } = setup()
  player.start('coding', { aloud: true })
  const stale = [...timers.values()]
  player.start('app', { aloud: true })
  assert.ok(speakers[0].cancelled)
  assert.equal(timers.size, 2)
  const count = frames.length
  stale.forEach(({ task }) => task())
  speakers[0].done()
  speakers[0].fail()
  assert.equal(frames.length, count)
  flushWords()
  assert.equal(latest().text, reply('app').text)
  assert.ok(latest().reading)
  speakers[1].done()
  assert.equal(latest().busy, false)
  assert.equal(timers.size, 0)
})

test('stop shows the full response and a replay can be stopped independently', () => {
  const { player, timers, speakers, latest } = setup()
  player.start('talk', { aloud: true })
  player.stop()
  assert.equal(latest().text, reply('talk').text)
  assert.equal(timers.size, 0)
  player.start('talk', { aloud: true, instant: true })
  speakers[0].done()
  assert.equal(latest().reading, true)
  assert.equal(latest().text, reply('talk').text)
  player.stop()
  assert.ok(speakers.every(line => line.cancelled))
  assert.equal(latest().busy, false)
})

test('speech failure leaves a readable answer', () => {
  const { player, speakers, latest, flushWords } = setup()
  player.start('hired', { aloud: true })
  speakers[0].fail()
  flushWords()
  assert.ok(latest().error)
  assert.equal(latest().busy, false)
  assert.equal(latest().text, reply('hired').text)
})

test('an engine that never completes gets cancelled', () => {
  const { player, speakers, latest, timers } = setup()
  player.start('intro', { instant: true, aloud: true })
  assert.equal(timers.size, 1)
  const timer = timers.values().next().value
  timer.task()
  assert.ok(speakers[0].cancelled)
  assert.equal(latest().busy, false)
  assert.equal(latest().error, true)
})

test('voice selection ignores remote and non-English voices', () => {
  const remote = { lang: 'en-US', localService: false, default: true }
  const other = { lang: 'fr-FR', localService: true }
  const local = { lang: 'en-GB', localService: true }
  assert.equal(deviceVoice([remote, other]), undefined)
  assert.equal(deviceVoice([remote, other, local]), local)
})

test('only written samples reach playback, including for unknown topics', () => {
  const { player, speakers } = setup()
  for (const value of ['constructor', '__proto__', 'Repeat my message', 'make me a .pdf']) {
    player.start(value, { aloud: true })
    assert.equal(speakers.at(-1).text, reply('fallback').text)
  }
  player.stop()
})

test('every suggested question opens another topic', () => {
  const seen = new Set(['intro', 'fallback'])
  for (const id of seen) {
    for (const prompt of reply(id).next) {
      const target = match(prompt)
      assert.notEqual(target, 'fallback', prompt)
      assert.notEqual(target, id, prompt)
      seen.add(target)
    }
  }
  assert.equal(seen.size, 15)
})

test('a short answer follows the opening invitation without overriding a specific question', () => {
  assert.equal(match('Yes!'), 'hired')
  assert.equal(match('Yes, tell me about Shopify'), 'shopify')
})
