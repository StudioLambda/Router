import * as k from 'docs:figures/kit/iso-kit'
import { fit, join, openParts, plan, type Part, type Point } from 'docs:figures/parts'

export const view = { width: 1216, height: 640, free: 0 }

/**
 * The patterns, in the order that they were added.
 */
export const patterns = ['/stations/:id', '/files/*path', '/stations/nearby', '/', '/stations']

const bench = plan(-286, -124, 572, 248, 6)
const feeder = plan(-268, -104, 26, 208, 3)
const top = 18
const lampX = 246
const rows = patterns.map((_, index) => -84 + index * 42)

/** Where each part of a path is: the first slash, and two names. */
const cells = [
  [-214, -176],
  [-170, -28],
  [-22, 120],
] as const

const parts = openParts(
  fit([...k.boxCorners(bench, -19, 0), [feeder.x, feeder.y, 50]], view, { pad: 40, azimuth: 54 })
)
const { P, line, slab, post, dots, onLeft } = parts

function drawLane(pattern: string, index: number): Part {
  const y = rows[index]!
  const names = ['/', ...pattern.split('/').filter(Boolean)]
  const face = y + 9

  return {
    still: [
      // The wire under everything, from the feeder to the lamp.
      slab(plan(feeder.x + feeder.w, y - 3, lampX - feeder.x - feeder.w - 12, 6, 1), 0, 3),
      line(k.lineOnTop([feeder.x + feeder.w + 3, y], [lampX - 14, y], 3, P)),
      ...names.map(function (name, cell) {
        const [from, to] = cells[cell]!
        const box = plan(from, y - 9, to - from, 18, 2)
        const isOpen = name.startsWith(':') || name.startsWith('*')

        return [
          slab(box, 0, top, { tone: isOpen ? 'mid' : 'hi' }, 0.6),
          line(k.planOutline(k.insetPlan(box, 5), top, P, 3)),
          // A name is solid. A parameter has room for anything.
          isOpen ? parts.fill(onLeft(from + 5, face, 3, to - from - 10, 12), 'figure-recess') : '',
          isOpen ? line(onLeft(from + 5, face, 3, to - from - 10, 12), { tone: 'mid' }) : '',
          parts.textOnLeft(from + (cell === 0 ? 14 : 12), face, 5.6, name, 11, 'hi'),
          isOpen
            ? ''
            : dots([
                [from + 5, face, 9],
                [to - 5, face, 9],
              ]),
        ].join('')
      }),
      post(lampX, y, 14, 0, 7),
      line(k.knurl(lampX, y, 14, 1, 5.6, 40, P)),
      parts.glass(parts.solid(k.cylinder(lampX, y, 9.5, 7, 22, P, 40, 0.8), { crease: 'lo' })),
      post(lampX, y, 9.5, 29, 3, { tone: 'hi' }),
    ].join(''),
    moving: `<g data-bulb="${index}"></g>`,
  }
}

/**
 * The drawing of the sorter.
 */
export const drawing = join([
  {
    still: [
      parts.bench(bench),
      slab(feeder, 0, 26, { tone: 'hi' }, 1),
      line(k.planOutline(k.insetPlan(feeder, 5), 26, P, 4), { tone: 'mid' }),
      dots(k.corners(feeder, 3).map(([x, y]) => [x, y, 26])),
      parts.textOnTop(feeder.x + 16.4, 22, 26, 'PATH', 10),
    ].join(''),
    moving: '',
  },
  ...patterns.map(drawLane),
])

/**
 * What the browser needs to light it.
 */
export const sorter = {
  solids: {
    projection: P,
    boxes: [
      [
        [bench.x, bench.y, -12],
        [bench.x + bench.w, bench.y + bench.d, 0],
      ],
      [
        [feeder.x, feeder.y, 0],
        [feeder.x + feeder.w, feeder.y + feeder.d, 26],
      ],
      ...patterns.map((pattern, index) => [
        [cells[0][0], rows[index]! - 9, 0],
        [cells[pattern.split('/').filter(Boolean).length]![1], rows[index]! + 9, top],
      ]),
    ] as [Point, Point][],
    columns: rows.map((y): [number, number, number, number] => [lampX, y, 14, 7]),
  },
  start: feeder.x + feeder.w,
  top,
  lampX,
  rows,
  cells: cells.map(([from, to]) => [from, to] as [number, number]),
}

export type SorterPlan = typeof sorter
