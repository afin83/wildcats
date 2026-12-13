import back from './assets/uniform-back.png'
import front from './assets/uniform-front.png'
import trainingBack from './assets/uniform-training-back.png'
import trainingFront from './assets/uniform-training-front.png'

export const uniformProducts = [
  { name: 'Wildcats playing singlet', required: true, price: '$50.00', type: 'singlet', front, back },
  { name: 'Wildcats playing shorts', required: true, price: '$40.00', type: 'shorts' },
  { name: 'Wildcats training singlet', required: false, price: '$40.00', type: 'singlet', front: trainingFront, back: trainingBack },
  { name: 'Second hand', price: 'From $25.00', type: 'second-hand' },
] as const

export function uniformLabel(product: typeof uniformProducts[number]) {
  if (product.type === 'second-hand') return 'Second hand uniforms (limited sizes and stock)'
  return `${product.name} (${product.required ? 'required' : 'optional'})`
}
