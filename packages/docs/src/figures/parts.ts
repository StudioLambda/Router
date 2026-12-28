import * as k from 'docs:figures/kit/iso-kit'
import { frameAlong, solidOf } from 'docs:figures/kit/lathe.mjs'
import { tubePieces, tubeSvg } from 'docs:figures/kit/tube.mjs'

export type Point = k.Point3

/**
 * A part of a drawing: what never moves, and what does.
 */
export interface Part {
  readonly still: string
  readonly moving: string
}

/**
 * The plan of a box: a corner and its size.
 */
export const plan = (x: number, y: number, w: number, d: number, r = 1): k.Plan => ({
  x,
  y,
  w,
  d,
  r,
})

/**
 * Joins parts, from back to front.
 */
export const join = (parts: readonly Part[]): Part => ({
  still: parts.map(({ still }) => still).join(''),
  moving: parts.map(({ moving }) => moving).join(''),
})

/**
 * Rounds a route, as the browser downloads it.
 */
export const round = (points: readonly Point[]) =>
  points.map(([x, y, z]): Point => [
    Math.round(x * 10) / 10,
    Math.round(y * 10) / 10,
    Math.round(z * 10) / 10,
  ])

/**
 * Fits a drawing in the right part of its view, and leaves the rest free.
 */
export function fit(
  points: readonly Point[],
  view: { readonly width: number; readonly height: number; readonly free: number },
  options: k.FitOptions
): k.Projection {
  const fitted = k.fitProjection([...points], view.width - view.free, view.height, options)

  return { ...fitted, origin: [fitted.origin[0] + view.free, fitted.origin[1]] }
}

/**
 * The things that the figures are made of, seen by one camera.
 */
export function openParts(P: k.Projection) {
  const at = (point: Point) => k.iso(point, P)
  const solid = k.solidSvg
  const line = k.lineSvg
  const dots = (points: readonly Point[], size = 0.6) => k.dotsSvg(points.map(at), { size })
  const slab = (box: k.Plan, z: number, h: number, style: k.SolidStyle = {}, bevel = 0.6) =>
    solid(k.slabOf(box, z, h, P, 4, bevel), { tone: 'mid', ...style })
  const post = (x: number, y: number, r: number, z: number, h: number, style?: k.SolidStyle) =>
    solid(k.cylinder(x, y, r, z, h, P, r > 20 ? 72 : 36, 0.8), { tone: 'mid', ...style })

  /** A closed rectangle on the face that looks to the left. */
  const onLeft = (x: number, y: number, z: number, w: number, h: number) =>
    k.pathOf([at([x, y, z]), at([x + w, y, z]), at([x + w, y, z + h]), at([x, y, z + h])], true)

  /** A closed rectangle on the face that looks to the right. */
  const onRight = (x: number, y: number, z: number, d: number, h: number) =>
    k.pathOf([at([x, y, z]), at([x, y + d, z]), at([x, y + d, z + h]), at([x, y, z + h])], true)

  const fill = (d: string, name: string) => `<path class="${name}" d="${d}"/>`
  const text = (matrix: string, words: string, size: number, tone: k.Tone = 'mid') =>
    k.faceTextSvg(matrix, words, { size, tone })
  const textOnLeft = (x: number, y: number, z: number, words: string, size = 7, tone?: k.Tone) =>
    text(k.sideMatrix([x, y], z, P, 'left'), words, size, tone)
  const textOnTop = (x: number, y: number, z: number, words: string, size: number, tone?: k.Tone) =>
    text(k.topMatrix([x, y], z, P, 'y'), words, size, tone)

  /**
   * The bench under everything, on its feet, with a ruler along one side.
   */
  function bench(box: k.Plan, h = 12, foot = 7) {
    const low = -h - foot
    const screws = k.corners(box, 13)
    const ruler = plan(box.x + box.w - 24, box.y + 26, 9, Math.min(300, box.d - 52))
    const ticks = k.topTicks(
      ruler.y + 6,
      ruler.y + ruler.d - 6,
      4,
      5,
      ruler.x,
      0.8,
      [3, 5.6],
      P,
      'y'
    )

    return [
      `<path class="iso-halo" d="${k.haloOf(box, low, h, P)}"/>`,
      ...k.corners(box, 24).map(([x, y]) => post(x, y, 9, low, foot, { tone: 'lo' })),
      slab(box, -h, h, {}, 1.4),
      line(k.sideSeam(box, -h + 3, P, 4), { tone: 'faint' }),
      line(k.planOutline(k.insetPlan(box, 5), 0, P, 4), { tone: 'faint' }),
      line(screws.map(([x, y]) => k.ring(x, y, 2.6, 0, P, 20)).join('')),
      line(screws.map(([x, y]) => k.lineOnTop([x - 1.7, y], [x + 1.7, y], 0, P)).join('')),
      slab(ruler, 0, 0.8, { tone: 'lo', crease: 'none' }, 0),
      line(ticks.minor),
      line(ticks.major, { tone: 'mid' }),
    ].join('')
  }

  /**
   * A pipe or a cable.
   */
  const tube = (route: readonly Point[], radius: number, tone: k.Tone = 'mid') =>
    tubePieces(route, radius, P, { maxLength: 400, caps: false })
      .map((piece) => tubeSvg(piece, { tone }))
      .join('')

  const glass = (content: string) => `<g class="figure-glass">${content}</g>`

  /**
   * A ring around a pipe, where it meets something.
   */
  const collar = (from: Point, axis: Point, length: number, radius: number) =>
    solid(
      solidOf(
        [
          [0, radius],
          [length, radius],
        ],
        frameAlong(from, axis),
        P
      ),
      { tone: 'mid' }
    )

  const led = (point: Point, name: string) => {
    const [x, y] = at(point)

    return `<circle class="figure-led" data-led="${name}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5"/>`
  }

  return {
    P,
    at,
    solid,
    line,
    dots,
    slab,
    post,
    onLeft,
    onRight,
    fill,
    textOnLeft,
    textOnTop,
    bench,
    tube,
    glass,
    collar,
    led,
  }
}
