export type FeaturePace = 'auto' | 'manual'

const eraseTiming = {
  auto: { stagger: 250, duration: 420, overlap: 150 },
  manual: { stagger: 75, duration: 175, overlap: 90 },
}

type Mark = { start: number; duration: number; order: number }
type SketchMotion = {
  draw: Animation
  marks: Mark[]
  erase?: { animation: Animation; duration: number }
}

const motion = new WeakMap<SVGSVGElement, SketchMotion>()

export function drawFeatureSketch(svg: SVGSVGElement, pace: FeaturePace) {
  const strokes = Array.from(svg.querySelectorAll<SVGPathElement>('.concept-stroke'), path => ({
    path,
    delay: Number.parseFloat(path.style.getPropertyValue('--mark-delay')),
    duration: Number.parseFloat(path.style.getPropertyValue('--mark-duration')),
  }))
  if (!strokes.length) return

  const first = Math.min(...strokes.map(stroke => stroke.delay))
  const last = Math.max(...strokes.map(stroke => stroke.delay + stroke.duration))
  const scale = Math.min(1, (pace === 'manual' ? 1250 : 3000) / (last - first))
  const span = Math.max(1, ...strokes.map(stroke => stroke.delay - first))

  // One clock drives the SVG. Each path translates it into its own dash offset.
  const marks = strokes.map(({ path, delay, duration }) => {
    const start = (delay - first) * scale
    const length = Math.max(1, duration * scale)
    const order = 1 - (delay - first) / span
    path.style.setProperty('--ink-start', String(start))
    path.style.setProperty('--ink-speed', String(1 / length))
    path.style.setProperty('--ink-order', String(order))
    return { start, duration: length, order }
  })

  const duration = Math.max(...marks.map(mark => mark.start + mark.duration))
  const draw = svg.animate([{ '--home-draw-time': 0 }, { '--home-draw-time': duration }], { duration, fill: 'both' })
  motion.set(svg, { draw, marks })

  return () => {
    draw.cancel()
    motion.get(svg)?.erase?.animation.cancel()
    motion.delete(svg)
  }
}

export function eraseFeatureSketch(svg: SVGSVGElement, pace: FeaturePace) {
  const sketch = motion.get(svg)
  if (!sketch) return { handoff: 0, linger: 0 }

  const { stagger, duration, overlap } = eraseTiming[pace]
  if (sketch.erase) {
    // A click during an automatic handoff speeds up the same retracting strokes.
    const { animation, duration: end } = sketch.erase
    const rate = pace === 'manual' ? 3 : 1
    animation.updatePlaybackRate(rate)
    const remaining = Math.max(0, (end - Number(animation.currentTime)) / rate)
    return { handoff: Math.max(0, remaining - overlap), linger: Math.min(remaining, overlap) }
  }

  const drawTime = Number(sketch.draw.currentTime)
  sketch.draw.pause()
  const finish = Math.max(0, ...sketch.marks.map(mark => {
    const visible = Math.min(1, (drawTime - mark.start) / mark.duration)
    return visible > 0 ? stagger * mark.order + duration * visible : 0
  }))
  if (!finish) return { handoff: 0, linger: 0 }

  svg.style.setProperty('--erase-stagger', String(stagger))
  svg.style.setProperty('--erase-speed', String(1 / duration))
  const animation = svg.animate([{ '--home-erase-time': 0 }, { '--home-erase-time': finish }], { duration: finish, fill: 'both' })
  sketch.erase = { animation, duration: finish }

  return { handoff: Math.max(0, finish - overlap), linger: Math.min(finish, overlap) }
}
