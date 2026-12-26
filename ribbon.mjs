// Pen strokes fan out from the portrait. Animation follows the reply's
// playback state and never needs microphone access or a running audio graph.
export function ribbon(canvas, portrait, motion) {
  const context = canvas.getContext('2d')
  if (!context) return () => {}
  let frame
  let active = false
  let width, height, length
  let phase = 0
  let last = 0

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const scale = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    context.setTransform(scale, 0, 0, scale, 0, 0)
    length = (width - portrait.offsetWidth) / 2 - Math.min(30, width * .047)
    paint()
  }

  function paint() {
    context.clearRect(0, 0, width, height)
    if (length <= 0) return
    const lines = height < 150 ? 13 : 18
    context.lineWidth = Math.min(1.55, Math.max(.76, height / 202))
    context.strokeStyle = '#fff'
    context.globalAlpha = .95
    for (const side of [1, -1]) {
      context.save()
      context.translate(side === 1 ? 0 : width, height / 2)
      context.scale(side, side)
      for (let n = 0; n < lines; n++) {
        const depth = (n / (lines - 1)) - .5
        context.beginPath()
        for (let x = 0; x <= 130; x++) {
          const u = x / 130
          const angle = u * Math.PI * 2.30 - .83 - phase
          const sweep = .295 * Math.sin(angle)
          const twist = depth * .38 * Math.cos(6.85 * u - .45 - phase * .84)
          const bend = depth ** 2 * .15 * Math.cos(angle + 2.5)
          context.lineTo(length * u, height * (sweep + twist + bend) * (1 - u ** 9))
        }
        context.stroke()
      }
      context.restore()
    }
  }

  function tick(now) {
    phase += Math.min(now - last, 50) * .003
    last = now
    paint()
    if (active && !motion.matches) frame = requestAnimationFrame(tick)
  }

  function setActive(value) {
    cancelAnimationFrame(frame)
    active = value
    if (active && !motion.matches) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }

  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  observer.observe(portrait)
  motion.addEventListener('change', () => setActive(active))
  return setActive
}
