// A line drawing, not a recording or an amplitude meter. Let the ink settle
// between turns so the page does no continuous drawing while it is idle.
export function ribbon(canvas, title, motion) {
  const context = canvas.getContext('2d')
  if (!context) return () => {}
  let frame
  let active = false
  let width, height, length
  let origin = performance.now()

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const scale = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    context.setTransform(scale, 0, 0, scale, 0, 0)
    length = (width - title.offsetWidth) / 2 - Math.min(38, width * .038)
    paint(0)
  }

  function paint(time) {
    context.clearRect(0, 0, width, height)
    if (length <= 0) return
    const lines = width < 650 ? 30 : 48
    for (const side of [1, -1]) {
      context.save()
      context.translate(side === 1 ? 0 : width, height / 2)
      context.scale(side, side)
      const ink = context.createLinearGradient(0, 0, length, 0)
      ink.addColorStop(0, '#2c48f4')
      ink.addColorStop(.26, '#557cff')
      ink.addColorStop(.52, '#92c6ff')
      ink.addColorStop(.81, '#3555ff')
      ink.addColorStop(1, '#668eff')
      context.strokeStyle = ink
      context.lineWidth = width < 650 ? .8 : 1.1
      context.globalAlpha = .85
      for (let n = 0; n < lines; n++) {
        const depth = n / (lines - 1)
        context.beginPath()
        for (let x = 0; x <= 105; x++) {
          const u = x / 105
          const phase = time * 1.6 + depth * 1.7 + u * 8.2
          const hair = .27 * Math.sin(phase) + .12 * (depth - .5) * Math.cos(u * 6 - time)
          const bend = .12 * Math.sin(u * 5.5 - time + depth * 3.8)
          const taper = 1 - u ** 4
          context.lineTo(u * length, (hair + bend) * height * taper)
        }
        context.stroke()
      }
      context.restore()
    }
  }

  function tick(now) {
    paint((now - origin) / 1000)
    if (active && !motion.matches) frame = requestAnimationFrame(tick)
  }

  function setActive(value) {
    cancelAnimationFrame(frame)
    active = value
    if (active && !motion.matches) {
      origin = performance.now()
      frame = requestAnimationFrame(tick)
    } else if (motion.matches) paint(0)
  }

  resize()
  new ResizeObserver(resize).observe(title)
  window.addEventListener('resize', resize)
  motion.addEventListener('change', () => setActive(active))
  return setActive
}
