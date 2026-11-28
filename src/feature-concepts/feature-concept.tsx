import { use, useId, useState } from 'react'
import { useReducedMotion } from '../use-reduced-motion'
import { PencilStrokes } from './pencil-strokes'
import type { FeatureConceptRoute } from './routes'
import type { Sketch } from './sketch'
import './feature-concepts.css'

type ConceptSlug = FeatureConceptRoute['slug']

const loadSketch = {
  'first-dribble': () => import('./first-dribble').then(module => module.firstDribble),
  'hang-time': () => import('./hang-time').then(module => module.hangTime),
  'the-huddle': () => import('./the-huddle').then(module => module.theGather),
  'full-court': () => import('./full-court').then(module => module.fullCourt),
}
const sketches = new Map<ConceptSlug, Promise<Sketch>>()

function artwork(slug: ConceptSlug) {
  const pending = sketches.get(slug)
  if (pending) return pending
  const sketch = loadSketch[slug]()
  sketches.set(slug, sketch)
  return sketch
}

export default function FeatureConcept({ concept }: { concept: FeatureConceptRoute }) {
  const sketch = use(artwork(concept.slug))
  const animation = concept.animation ? sketch.animations?.[concept.animation] : undefined
  const [take, setTake] = useState(0)
  const reduceMotion = useReducedMotion()
  const descriptionId = useId()

  const drawing = (
    <svg
      key={take}
      className="concept-drawing"
      aria-hidden={reduceMotion ? undefined : true}
      role={reduceMotion ? 'img' : undefined}
      aria-label={reduceMotion ? concept.description : undefined}
      viewBox={`0 0 ${sketch.width} ${sketch.height}`}
      width={sketch.width}
      height={sketch.height}
      xmlns="http://www.w3.org/2000/svg"
    >
      {sketch.layers.map((layer, index) => (
        <PencilStrokes key={layer.role} layer={layer} timing={animation?.timing[index]} />
      ))}
      {!reduceMotion && animation?.pens?.map(pen => {
        const begin = `${pen.delay}ms`
        const duration = `${pen.duration}ms`
        return (
          <circle
            key={pen.delay}
            className="concept-pen-tip"
            r="1.65"
            fill="var(--concept-pencil-color)"
            pointerEvents="none"
            visibility="hidden"
          >
            <animateMotion path={pen.path} begin={begin} dur={duration} calcMode="paced" fill="freeze" />
            <set attributeName="visibility" to="visible" begin={begin} dur={duration} />
          </circle>
        )
      })}
    </svg>
  )

  return (
    <main className={`concept-stage concept-stage--${concept.slug}`} data-animation={concept.animation} aria-label={concept.title}>
      {reduceMotion ? (
        <div className="concept-frame">{drawing}</div>
      ) : (
        <button
          type="button"
          className="concept-frame concept-replay"
          aria-label={`Replay ${concept.title}`}
          aria-describedby={descriptionId}
          onClick={() => setTake(previous => previous + 1)}
        >
          {drawing}
        </button>
      )}
      <p id={descriptionId} hidden>{concept.description}</p>
    </main>
  )
}
