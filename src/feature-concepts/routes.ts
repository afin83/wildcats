import type { DrawingVariation } from './sketch'

const fullCourt = {
  slug: 'full-court',
  title: 'Full Court',
  description: 'A wide-angle pencil sketch from behind a junior player driving down the court, with one sneaker looming close to the lens.',
} as const

const sketches = [
  {
    slug: 'first-dribble',
    title: 'First Dribble',
    description: 'A pencil sketch of a junior guard making a low crossover, with the basketball and lead sneaker close to the lens.',
  },
  {
    slug: 'hang-time',
    title: 'Hang Time',
    description: 'A pencil sketch of a junior player reaching for a layup. The view from below exaggerates the raised knee and the near sneaker sole.',
  },
  {
    slug: 'the-huddle',
    title: 'The Gather',
    description: 'A pencil sketch of a junior player pivoting as she catches a pass, with both hands and the basketball filling the foreground.',
  },
  fullCourt,
] as const

export type FeatureConceptRoute = {
  slug: (typeof sketches)[number]['slug']
  title: string
  description: string
  animation?: DrawingVariation
}

const variations = [
  { animation: 'one-line', title: 'One Line', description: 'A single pen starts at the foreground sneaker, then the upper body, ball and court draw in alongside it.' },
  { animation: 'court-first', title: 'Court First', description: 'The court markings establish the perspective before the player draws in.' },
  { animation: 'outline-first', title: 'Outline First', description: 'The main contours draw first, followed by construction marks and accents.' },
  { animation: 'fast-break', title: 'Fast Break', description: 'The sketch draws in a quick diagonal sweep from the foreground sneaker toward the ball.' },
] as const

export const featureConcepts: readonly FeatureConceptRoute[] = [
  ...sketches,
  ...variations.map(({ animation, title, description }) => ({
    ...fullCourt,
    title: `Full Court · ${title}`,
    description: `${fullCourt.description} ${description}`,
    animation,
  })),
]
