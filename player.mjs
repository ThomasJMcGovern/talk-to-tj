import { reply } from './replies.mjs'

export function deviceVoice(voices) {
  const local = voices.filter(voice => voice.localService && /^en(?:[-_]|$)/i.test(voice.lang))
  return local.find(voice => voice.default) ?? local[0]
}

// Only the newest turn can write to the screen. Browsers sometimes dispatch
// an error synchronously during cancel(), and sometimes dispatch it much later.
export function createPlayer({ draw, speak, schedule = setTimeout, clear = clearTimeout }) {
  let current

  function invalidate() {
    const old = current
    current = undefined
    if (!old) return
    clear(old.step)
    clear(old.watchdog)
    old.silence?.()
  }

  function start(id, { aloud = false, instant = false } = {}) {
    invalidate()
    const text = reply(id).text
    const words = text.split(' ')
    let count = 0
    const turn = { id, text: '', streaming: true, reading: aloud, error: false }
    current = turn
    const update = () => {
      if (current !== turn) return
      draw({ id, text: turn.text, busy: turn.reading || turn.streaming, reading: turn.reading, error: turn.error })
    }
    function advance() {
      if (current !== turn) return
      turn.text = instant ? text : words.slice(0, ++count).join(' ')
      turn.streaming = count < words.length && !instant
      if (turn.streaming) turn.step = schedule(advance, /[.,?!]$/.test(turn.text) ? 220 : 99)
      update()
    }
    advance()
    if (!aloud) return

    const finish = (error = false) => {
      if (current !== turn || !turn.reading) return
      clear(turn.watchdog)
      turn.reading = false
      turn.silence = undefined
      turn.error = error
      update()
    }
    // Start in the user gesture. Some devices block delayed speech.
    try {
      const silence = speak(text, () => finish(), () => finish(true))
      if (!turn.reading) return
      turn.silence = silence
      turn.watchdog = schedule(() => {
        if (current !== turn || !turn.reading) return
        finish(true)
        silence()
      }, 24000)
    } catch {
      finish(true)
    }
  }

  function stop() {
    if (!current) return
    const { id } = current
    invalidate()
    draw({ id, text: reply(id).text, busy: false, reading: false, error: false })
  }

  return { start, stop }
}
