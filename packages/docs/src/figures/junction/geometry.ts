import * as k from 'docs:figures/kit/iso-kit'
import { fillet, resample } from 'docs:figures/kit/lathe.mjs'
import { fit, join, openParts, plan, round, type Part, type Point } from 'docs:figures/parts'

export const view = { width: 640, height: 560, free: 0 }

const bench = plan(-132, -126, 264, 256, 6)
const screen = plan(-70, -104, 140, 34, 2)
const screenTop = 66
const hub = [0, 6] as const
const row = 78
const names = ['LINK', 'FORM', 'BACK', 'CODE']
const keys = names.map((name, index) => ({ name, x: -118 + index * 61 }))

const parts = openParts(
  fit([...k.boxCorners(bench, -19, 0), ...k.boxCorners(screen, 0, screenTop)], view, {
    pad: 30,
    azimuth: 42,
  })
)
const { P, line, slab, post, dots, onLeft, onRight } = parts

/** From each key to the lamp in the middle. */
const cables = keys.map(({ x }, index) =>
  round(
    resample(
      fillet(
        [
          [x + 26, row + 2, 2],
          [x + 26, row - 14 - Math.abs(index - 1.5) * 4, 2],
          [-9 + index * 6, 44, 2],
          [-9 + index * 6, 30, 2],
        ],
        10
      ),
      3
    ) as Point[]
  )
)

/** From the lamp to the screen. */
const out: Point[] = [
  [0, -16, 2],
  [0, -44, 2],
  [0, -72, 2],
]

function drawScreen(): Part {
  const { x, w, y, d } = screen
  const face = y + d
  const side = x + w

  return {
    still: [
      slab(k.insetPlan(screen, -3), 0, 4),
      slab(screen, 4, screenTop - 4, { tone: 'hi' }, 1.2),
      parts.fill(onLeft(x + 8, face, 18, w - 16, 32), 'figure-recess'),
      line(onLeft(x + 8, face, 18, w - 16, 32), { tone: 'mid' }),
      parts.textOnLeft(x + 9, face, 54, 'NAVIGATE EVENT', 7),
      line([0, 1, 2, 3, 4].map((at) => onLeft(side - 32 + at * 5, face, 8, 2, 6)).join('')),
      dots([
        [x + 5, face, 9],
        [side - 5, face, 9],
        [x + 5, face, 61],
        [side - 5, face, 61],
      ]),
      line(
        Array.from({ length: 8 }, (_, line) =>
          onRight(side, y + 7, 16 + line * 5, d - 14, 1.8)
        ).join('')
      ),
      line(k.planOutline(k.insetPlan(screen, 5), screenTop, P, 4), { tone: 'faint' }),
    ].join(''),
    moving: [
      `<g transform="${k.sideMatrix([0, face], 26, P, 'left')}">`,
      `<clipPath id="kind"><rect x="${9 - w / 2}" y="-24" width="${w - 18}" height="30"/></clipPath>`,
      '<g clip-path="url(#kind)" data-face="0">',
      '<text class="figure-number figure-word" text-anchor="middle">–</text>',
      '<text class="figure-number figure-word" text-anchor="middle" y="40"></text></g></g>',
    ].join(''),
  }
}

function drawHub(): Part {
  return {
    still: [
      parts.tube(out, 2.4),
      post(...hub, 27, 0, 8),
      line(k.knurl(...hub, 27, 1.4, 6.2, 72, P)),
      post(...hub, 20, 8, 5),
      line(k.ring(...hub, 9, 13, P, 32)),
      parts.glass(parts.solid(k.cylinder(...hub, 15, 13, 32, P, 52, 1), { crease: 'lo' })),
      post(...hub, 15, 45, 4, { tone: 'hi' }),
      line(k.ring(...hub, 10, 49, P, 32)),
      post(...hub, 4, 49, 4, { tone: 'hi' }),
    ].join(''),
    moving: '<g data-bulb="0"></g>',
  }
}

function drawKey({ name, x }: (typeof keys)[number], index: number): Part {
  const box = plan(x, row, 52, 34, 2)
  const [h, face, side] = [30, row + 34, x + 52]
  const button = [x + 26, row + 17] as const
  const body = k.slabOf(box, 3, h - 3, P, 4, 1)

  return {
    still: [
      parts.tube(cables[index]!, 2),
      slab(k.insetPlan(box, -2), 0, 3),
      parts.solid(body, { tone: 'hi' }),
      parts.fill(onLeft(x + 6, face, 9, 40, 14), 'figure-recess'),
      line(onLeft(x + 6, face, 9, 40, 14), { tone: 'mid' }),
      parts.textOnLeft(x + 13, face, 12.4, name, 11),
      line([0, 1, 2, 3].map((line) => onRight(side, row + 7, 8 + line * 4.4, 20, 1.6)).join('')),
      line(k.planOutline(k.insetPlan(box, 4), h, P, 3), { tone: 'faint' }),
      line(k.ring(...button, 13, h, P, 36), { tone: 'mid' }),
    ].join(''),
    moving: [
      `<g class="figure-control" data-reader="${index}" role="button" tabindex="0" aria-label="${name.toLowerCase()}">`,
      parts.fill(body.fill, 'figure-hit'),
      `<g data-button="${index}">`,
      parts.solid(k.cylinder(...button, 10.5, h, 5, P, 36, 0.8), { tone: 'hi', lit: true }),
      '</g></g>',
    ].join(''),
  }
}

/**
 * The drawing of the junction.
 */
export const drawing = join([
  { still: parts.bench(bench), moving: '' },
  drawScreen(),
  drawHub(),
  ...keys.map(drawKey),
])

/**
 * What the browser needs to move and to light it.
 */
export const junction = {
  solids: {
    projection: P,
    boxes: [
      [
        [bench.x, bench.y, -12],
        [bench.x + bench.w, bench.y + bench.d, 0],
      ],
      [
        [screen.x, screen.y, 0],
        [screen.x + screen.w, screen.y + screen.d, screenTop],
      ],
      ...keys.map(({ x }) => [
        [x, row, 0],
        [x + 52, row + 34, 30],
      ]),
    ] as [Point, Point][],
    columns: [
      [...hub, 27, 8],
      [...hub, 20, 13],
    ] as [number, number, number, number][],
  },
  cables,
  out,
  hub,
  window: [0, screen.y + screen.d, 34] as Point,
}

export type JunctionPlan = typeof junction
