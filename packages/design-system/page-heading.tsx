import { useEffect, useRef, type ReactNode } from 'react'
import './page-heading.css'

export type PageHeadingProps = {
  title: string
  eyebrow?: string
  intro?: ReactNode
}

type Diamond = { x: number; y: number; size: number; opacity: number }

function variation(column: number, row: number, salt: number) {
  const value = Math.sin(column * 127.1 + row * 311.7 + salt * 74.7) * 43758.5453
  return value - Math.floor(value)
}

function PageHeadingPattern() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const heading = canvas?.parentElement
    const context = canvas?.getContext('2d')
    if (!canvas || !heading || !context) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const spacing = 30
    const radius = 115
    let diamonds: Diamond[] = []
    let width = 0
    let height = 0
    let frame = 0
    let ink = ''
    let pointer: { x: number; y: number } | undefined
    let hovering = false
    let strength = 0

    function paint() {
      if (!context) return
      context.clearRect(0, 0, width, height)
      context.fillStyle = ink

      for (const diamond of diamonds) {
        const distance = pointer ? Math.hypot(diamond.x - pointer.x, diamond.y - pointer.y) : radius
        const influence = strength * Math.max(0, 1 - distance / radius) ** 2
        const size = diamond.size + influence * 5

        context.globalAlpha = diamond.opacity + influence * 0.32
        context.beginPath()
        context.moveTo(diamond.x, diamond.y - size)
        context.lineTo(diamond.x + size, diamond.y)
        context.lineTo(diamond.x, diamond.y + size)
        context.lineTo(diamond.x - size, diamond.y)
        context.closePath()
        context.fill()
      }
    }

    function animate() {
      frame = 0
      const target = hovering ? 1 : 0
      strength += (target - strength) * 0.22
      if (Math.abs(target - strength) < 0.01) strength = target
      paint()
      if (target !== strength) schedulePaint()
    }

    function schedulePaint() {
      if (!frame) frame = window.requestAnimationFrame(animate)
    }

    function updateInk() {
      if (!canvas) return
      ink = getComputedStyle(canvas).color
      paint()
    }

    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width
      height = entry.contentRect.height
      const scale = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.ceil(width * scale)
      canvas.height = Math.ceil(height * scale)
      context.setTransform(scale, 0, 0, scale, 0, 0)
      diamonds = []

      for (let row = 0; row < height / spacing; row++) {
        for (let column = 0; column < width / spacing; column++) {
          if (variation(column, row, 1) < 0.23) continue
          diamonds.push({
            x: (column + 0.5) * spacing + (variation(column, row, 2) - 0.5) * 8,
            y: (row + 0.5) * spacing + (variation(column, row, 3) - 0.5) * 8,
            size: 3 + variation(column, row, 4) * 7,
            opacity: 0.04 + variation(column, row, 5) * 0.16,
          })
        }
      }

      updateInk()
    })

    function onPointerMove(event: PointerEvent) {
      if (!canvas || reducedMotion.matches || event.pointerType === 'touch') return
      const bounds = canvas.getBoundingClientRect()
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
      hovering = true
      schedulePaint()
    }

    function onPointerLeave() {
      hovering = false
      if (strength || frame) schedulePaint()
    }

    function onMotionChange() {
      if (!reducedMotion.matches) return
      window.cancelAnimationFrame(frame)
      frame = 0
      hovering = false
      strength = 0
      pointer = undefined
      paint()
    }

    const theme = new MutationObserver(updateInk)
    for (let ancestor: HTMLElement | null = heading; ancestor; ancestor = ancestor.parentElement) {
      theme.observe(ancestor, { attributes: true, attributeFilter: ['data-theme'] })
    }
    resize.observe(canvas)
    heading.addEventListener('pointermove', onPointerMove)
    heading.addEventListener('pointerleave', onPointerLeave)
    reducedMotion.addEventListener('change', onMotionChange)

    return () => {
      window.cancelAnimationFrame(frame)
      resize.disconnect()
      theme.disconnect()
      heading.removeEventListener('pointermove', onPointerMove)
      heading.removeEventListener('pointerleave', onPointerLeave)
      reducedMotion.removeEventListener('change', onMotionChange)
    }
  }, [])

  return <canvas ref={canvasRef} className="ds-page-heading-pattern" aria-hidden="true" />
}

export function PageHeading({ title, eyebrow, intro }: PageHeadingProps) {
  return (
    <header className="ds-page-heading">
      <PageHeadingPattern />
      <div className="ds-page-heading-content">
        {eyebrow && <p className="mb-2 text-ds-body font-bold text-interaction-primary md:text-ds-lead">{eyebrow}</p>}
        <h1 className="max-w-[49rem] text-ds-h2 font-extrabold md:text-ds-display">{title}</h1>
        {intro && <div className="mt-4 max-w-[54rem] text-body md:text-lead">{intro}</div>}
      </div>
    </header>
  )
}
