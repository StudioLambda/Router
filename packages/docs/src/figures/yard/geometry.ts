import * as k from 'docs:figures/kit/iso-kit'
import { fit, join, openParts, plan, type Part, type Point } from 'docs:figures/parts'
import { headingOf, lineOf, lines, sideOf } from 'docs:figures/yard/track'

export const view = { width: 1216, height: 740, free: 366 }

const bench = plan(-112, -246, 226, 470, 6)
const board = plan(-100, -234, 200, 7, 1.5)
const boardZ = 66
const boardTop = 102
const slots = 12
const slot = 15.4
const front = -190
const buildings = lines.map((x) => plan(x - 25, front - 28, 50, 28, 1.5))
const roof = 42
const console = plan(-104, 104, 62, 30, 2)
const consoleTop = 44
const tower = plan(-42, -62, 20, 30, 2)
const towerTop = 88
const loader = -47
const mast = [88, -14] as const

const parts = openParts(
  fit([...k.boxCorners(bench, -19, 0), ...k.boxCorners(board, 0, boardTop)], view, {
    pad: 30,
    azimuth: 40,
  })
)
const { P, line, slab, post, dots, onLeft, onRight } = parts

function drawTracks(): Part {
  const tail = 206
  const stop = -180
  const sleepers = lines
    .flatMap((track) =>
      Array.from({ length: 33 }, (_, index) => [track, tail - 6 - index * 11.5] as const)
    )
    // The three lines are one before the points.
    .filter(([track, y]) => track === 0 || y < 100)
    .map(function ([track, y]) {
      const [dx, dy] = headingOf(track, y)
      const x = sideOf(track, y)
      const corner = (along: number, aside: number): Point => [
        x + dx * along - dy * aside,
        y + dy * along + dx * aside,
        0.4,
      ]

      return k.pathOf(
        [corner(-1.8, -12), corner(-1.8, 12), corner(1.8, 12), corner(1.8, -12)].map(parts.at),
        true
      )
    })

  return {
    still: [
      parts.fill(sleepers.join(''), 'figure-sleepers'),
      ...lines.flatMap((track) =>
        [-7.5, 7.5].map((aside) =>
          line(k.pathOf(lineOf(track, tail, stop, aside, 2).map(parts.at)), { tone: 'hi' })
        )
      ),
      ...lines.flatMap((track) =>
        [-9.1, 9.1].map((aside) =>
          line(k.pathOf(lineOf(track, tail, stop, aside, 1).map(parts.at)))
        )
      ),
      ...lines.map((track) => slab(plan(track - 12, stop - 3, 24, 5, 1), 0, 9)),
      slab(plan(-12, tail, 24, 5, 1), 0, 9),
    ].join(''),
    moving: '<path class="figure-way" data-way="0"/>',
  }
}

function drawBuilding(index: number): Part {
  const box = buildings[index]!
  const { x, y, w } = box
  const side = x + w
  const name = ['LIST', 'STATION', 'ACCOUNT'][index]!

  return {
    still: [
      slab(k.insetPlan(box, -3), 0, 3),
      slab(box, 3, roof - 3, { tone: 'hi' }, 1),
      parts.fill(onLeft(x + 7, front, 11, 36, 18), 'figure-recess'),
      line(onLeft(x + 7, front, 11, 36, 18), { tone: 'mid' }),
      line(
        [1, 2, 3].map((bar) => k.rise([x + 7 + bar * 9, front], 11, 29, P)).join('') +
          k.segment([x + 7, front, 20], [x + 43, front, 20], P)
      ),
      parts.textOnLeft(x + 7, front, 32.4, name, 5.4),
      line(onRight(side, y + 6, 4, 9, 20)),
      dots([[side, y + 13, 14]]),
      line(onRight(side, y + 18, 14, 6, 10)),
      slab(k.insetPlan(box, -3), roof, 3, { tone: 'hi' }),
      line(k.planOutline(k.insetPlan(box, 3), roof + 3, P, 4), { tone: 'faint' }),
      post(x + 38, y + 10, 4, roof + 3, 8),
    ].join(''),
    moving: '',
  }
}

/** The pattern of each line, on a plate beside it. */
function drawPlate(track: number, pattern: string): Part {
  const box = plan(track + 17, -172, 15, 96, 2)

  return {
    still: [
      slab(box, 0, 2.4),
      parts.textOnTop(track + 27.6, -82, 2.4, pattern, 9.6, 'hi'),
      dots([
        [track + 24.5, -79, 2.4],
        [track + 24.5, -169, 2.4],
      ]),
    ].join(''),
    moving: '',
  }
}

/** The address, on a board over the three lines. */
function drawBoard(): Part {
  const face = board.y + board.d
  const from = board.x + (board.w - slots * slot) / 2

  return {
    still: [
      ...[board.x + 8, board.x + board.w - 8].map((x) =>
        [slab(plan(x - 7, face - 11, 14, 14, 2), 0, 3), post(x, face - 4, 2.6, 3, boardZ - 3)].join(
          ''
        )
      ),
      slab(board, boardZ, boardTop - boardZ, { tone: 'hi' }, 1),
      line(onLeft(board.x + 3, face, boardZ + 3, board.w - 6, boardTop - boardZ - 6)),
      parts.textOnLeft(from, face, boardTop - 8.6, 'ADDRESS', 5.4),
      ...Array.from({ length: slots }, (_, index) => {
        const x = from + index * slot + 0.7

        return [
          parts.fill(onLeft(x, face, boardZ + 5, slot - 1.4, 21), 'figure-recess'),
          line(onLeft(x, face, boardZ + 5, slot - 1.4, 21)),
        ].join('')
      }),
    ].join(''),
    moving: Array.from({ length: slots }, (_, index) => {
      const x = from + index * slot + slot / 2
      const matrix = k.sideMatrix([x, face], boardZ + 9.6, P, 'left')

      return [
        `<g transform="${matrix}"><clipPath id="slot-${index}">`,
        `<rect x="${1 - slot / 2}" y="-16" width="${slot - 2}" height="20"/></clipPath>`,
        `<g clip-path="url(#slot-${index})" data-slot="${index}">`,
        '<text class="figure-address" text-anchor="middle"></text>',
        '<text class="figure-address" text-anchor="middle"></text></g></g>',
      ].join('')
    }).join(''),
  }
}

/** Where the request comes in. */
function drawConsole(): Part {
  const { x, w, y, d } = console
  const face = y + d

  return {
    still: [
      slab(k.insetPlan(console, -2), 0, 4),
      slab(console, 4, consoleTop - 4, { tone: 'hi' }, 1),
      parts.fill(onLeft(x + 4, face, 16, w - 8, 15), 'figure-recess'),
      line(onLeft(x + 4, face, 16, w - 8, 15), { tone: 'mid' }),
      parts.textOnLeft(x + 5, face, 34.5, 'GOING TO', 5.4),
      line([0, 1, 2, 3, 4].map((at) => onLeft(x + 5 + at * 4, face, 8, 1.8, 4)).join('')),
      line(
        Array.from({ length: 5 }, (_, row) =>
          onRight(x + w, y + 6, 14 + row * 4.4, d - 12, 1.6)
        ).join('')
      ),
      line(k.planOutline(k.insetPlan(console, 4), consoleTop, P, 4), { tone: 'faint' }),
      ...[0, 1, 2].map((lever) => post(x + 15 + lever * 16, y + 15, 4, consoleTop, 3)),
    ].join(''),
    moving: [
      `<text class="figure-request" data-request="0" transform="${k.sideMatrix([x + 7, face], 21.4, P, 'left')}"></text>`,
      parts.led([x + w - 8, face, 10], 'request'),
    ].join(''),
  }
}

/** What fills the wagon before it may go on. */
function drawLoader(): Part {
  const { x, y, w, d } = tower
  const face = y + d

  return {
    still: '',
    moving: [
      '<g data-loader="0">',
      slab(k.insetPlan(tower, -3), 0, 4),
      slab(tower, 4, towerTop - 4, { tone: 'hi' }, 1),
      line(onLeft(x + 3, face, 8, w - 6, towerTop - 14)),
      parts.textOnLeft(x + 4.4, face, 74, 'DATA', 4.6),
      line(
        Array.from({ length: 9 }, (_, row) => onLeft(x + 5, face, 24 + row * 5, w - 10, 2)).join('')
      ),
      line(onRight(x + w, y + 5, 12, d - 10, 26)),
      line(
        Array.from({ length: 7 }, (_, row) =>
          onRight(x + w, y + 7, 48 + row * 4, d - 14, 1.6)
        ).join('')
      ),
      line(k.planOutline(k.insetPlan(tower, 3), towerTop, P, 4), { tone: 'faint' }),
      parts.led([x + 6, face, 14], 'loader'),
      parts.led([x + 10, face, 14], 'loader'),
      parts.led([x + 14, face, 14], 'loader'),
      post(0, loader, 8.4, 54, 9),
      line(k.knurl(0, loader, 8.4, 56, 61, 30, P)),
      slab(plan(x + w, loader - 9, 11 - x - w, 18, 3), 62, 12, { tone: 'hi' }, 0.8),
      line(k.ring(0, loader, 6, 74, P, 28)),
      line(k.ring(0, loader, 3, 74, P, 20)),
      '</g>',
    ].join(''),
  }
}

/** What asks whether the wagon may pass. */
function drawSignal(): Part {
  const [x, y] = mast

  return {
    still: [
      slab(plan(x - 8, y - 8, 16, 16, 2), 0, 4),
      dots(k.corners(plan(x - 8, y - 8, 16, 16, 2), 2.4).map(([a, b]) => [a, b, 4])),
    ].join(''),
    moving: [
      '<g data-arm="0"><path class="figure-arm"/><path class="figure-arm-stripes"/></g>',
      '<g data-mast="0">',
      post(x, y, 3, 4, 40),
      line([14, 18].map((z) => k.sideArc(x, y, 3, z, P)).join('')),
      slab(plan(x - 5, y - 5, 10, 11, 1.5), 19, 10, { tone: 'hi' }, 0.4),
      slab(plan(x - 7, y - 5, 14, 10, 2), 42, 34, { tone: 'hi' }, 0.8),
      ...[66, 52].map((z) =>
        [
          parts.fill(k.sideRing([x, y + 5, z], 4.6, 'y', P, 28), 'figure-recess'),
          line(k.sideRing([x, y + 5, z], 4.6, 'y', P, 28), { tone: 'mid' }),
        ].join('')
      ),
      post(x, y, 2, 76, 5),
      '</g>',
    ].join(''),
  }
}

/**
 * The drawing of the railway yard.
 */
export const drawing = join([
  { still: parts.bench(bench), moving: '' },
  drawTracks(),
  drawBoard(),
  ...[0, 1, 2].map(drawBuilding),
  drawPlate(lines[0], '/stations'),
  drawPlate(lines[1], '/stations/:id'),
  drawPlate(lines[2], '/account'),
  drawConsole(),
  { still: '', moving: '<g data-car="0"></g>' },
  drawLoader(),
  drawSignal(),
])

const solidOfPlan = ({ x, y, w, d }: k.Plan, low: number, high: number): [Point, Point] => [
  [x, y, low],
  [x + w, y + d, high],
]

/**
 * What the browser needs to move and to light it.
 */
export const yard = {
  solids: {
    projection: P,
    boxes: [
      [...solidOfPlan(bench, -12, 0), 6] as [Point, Point, number],
      ...buildings.map((box) => solidOfPlan(k.insetPlan(box, -1), 0, roof + 3)),
      solidOfPlan(board, boardZ, boardTop),
      solidOfPlan(console, 0, consoleTop),
      solidOfPlan(tower, 0, towerTop),
      solidOfPlan(plan(tower.x + tower.w, loader - 9, 33, 18), 62, 74),
      solidOfPlan(plan(mast[0] - 2.5, mast[1] - 2.5, 5, 5), 0, 42),
      solidOfPlan(plan(mast[0] - 7, mast[1] - 5, 14, 10), 42, 76),
    ],
    columns: [] as [number, number, number, number][],
  },
  windows: lines.map((x): Point => [x, front, 20]),
  mast,
  loader,
  neon: [
    [board.x + 5, board.y + board.d + 1.5, boardZ - 2],
    [board.x + board.w - 5, board.y + board.d + 1.5, boardZ - 2],
  ] as [Point, Point],
}

export type YardPlan = typeof yard
