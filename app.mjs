import { match, reply } from './replies.mjs'
import { createPlayer, deviceVoice } from './player.mjs'
import { ribbon } from './ribbon.mjs'

const find = selector => document.querySelector(selector)
const input = find('#message')
const play = find('#play')
const voice = find('#voice')
const words = find('#words')
const question = find('#question')
const suggestions = find('#suggestions')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const animate = ribbon(find('canvas'), find('#portrait'), motion)

let voiceEnabled = false
let activeId = 'intro'
let reading = false
let synthesizer
let localVoice
let busy = false
let voiceFailed = false

function updateVoice() {
  voice.disabled = !localVoice
  voice.setAttribute('aria-pressed', String(voiceEnabled))
  voice.querySelector('span').textContent = !localVoice ? 'Text only' :
    voiceEnabled ? 'Device voice on' : 'Device voice off'
  const note = !localVoice ? 'Text samples only on this device. Try voice in the live chat.' :
    voiceFailed ? 'Voice playback stopped. You can still read the answer or try again.' :
    voiceEnabled ? 'A device voice reads the samples. Ask again anytime to interrupt.' :
    'Written samples. Questions stay in this tab.'
  find('#note').textContent = note
}

function loadVoices() {
  try {
    synthesizer = window.speechSynthesis
    localVoice = window.SpeechSynthesisUtterance && deviceVoice(synthesizer.getVoices())
  } catch {
    localVoice = null
  }
  if (!localVoice) voiceEnabled = false
  updateVoice()
}

function speak(text, done, fail) {
  if (!localVoice) throw new Error('No local English voice')
  const line = new SpeechSynthesisUtterance(text)
  line.voice = localVoice
  line.lang = localVoice.lang
  line.onend = done
  line.onerror = fail
  synthesizer.speak(line)
  return () => synthesizer.cancel()
}

function draw(state) {
  if (words.dataset.full !== reply(state.id).text) words.dataset.full = reply(state.id).text
  words.firstElementChild.textContent = state.text
  words.dataset.streaming = String(state.text !== reply(state.id).text)
  if (state.error && !voiceFailed) {
    voiceFailed = true
    voiceEnabled = false
    updateVoice()
  }
  if (busy !== state.busy) {
    busy = state.busy
    play.dataset.busy = String(busy)
    play.querySelector('span').textContent = busy ? 'Stop' : 'Replay'
    find('#symbol').setAttribute('d', busy ? 'M4 4h10v10H4Z' : 'M3 3v5h5 M3 8a6.5 6.5 0 1 1 1 5')
    animate(busy)
  }
  reading = state.reading
  if (!busy) {
    find('#transcript').textContent = state.text
    find('#contact').hidden = state.id !== 'contact'
    find('#more').hidden = state.id !== 'fallback'
  }
}

const player = createPlayer({ speak, draw })

function playAnswer(instant = motion.matches) {
  voiceFailed = false
  updateVoice()
  find('#contact').hidden = true
  find('#more').hidden = true
  player.start(activeId, { aloud: voiceEnabled, instant })
}

function showSuggestions() {
  // Reuse the controls so keyboard focus stays on the selected button.
  reply(activeId).next.forEach((prompt, index) => {
    const button = suggestions.children[index] ?? document.createElement('button')
    button.type = 'button'
    button.textContent = prompt
    if (!button.isConnected) suggestions.append(button)
  })
}

function ask(value) {
  const text = value.trim()
  if (!text) return input.focus()
  question.hidden = false
  question.textContent = text
  activeId = match(text)
  showSuggestions()
  playAnswer()
}

suggestions.addEventListener('click', event => {
  if (event.target.matches('button')) ask(event.target.textContent)
})

find('form').addEventListener('submit', event => {
  event.preventDefault()
  const text = input.value.trim()
  if (!text) return input.focus()
  input.value = ''
  ask(text)
  if (matchMedia('(max-width: 650px)').matches) {
    input.blur()
    question.scrollIntoView({ block: 'nearest' })
  }
})

voice.addEventListener('click', () => {
  voiceEnabled = !voiceEnabled
  if (voiceEnabled) playAnswer(true)
  else {
    if (reading) player.stop()
    updateVoice()
  }
})

play.addEventListener('click', () => busy ? player.stop() : playAnswer())
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') player.stop()
})
window.addEventListener('pagehide', player.stop)

loadVoices()
synthesizer?.addEventListener?.('voiceschanged', loadVoices)
showSuggestions()
player.start(activeId, { instant: true })
