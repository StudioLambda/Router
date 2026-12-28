import { type Point3 } from 'docs:figures/kit/iso-kit'

/** Where the line leaves the yard, and where the three lines run apart. */
const start = 128
const end = 10

/**
 * The lines, from one side to the other.
 */
export const lines = [-62, 0, 62] as const

/**
 * How far to the side a line is. Between two lines there is one more for
 * each position of the points, so they can turn smoothly.
 */
export function sideOf(line: number, y: number) {
  const share = Math.min(1, Math.max(0, (start - y) / (start - end)))

  return line * share * share * (3 - 2 * share)
}

/**
 * Where a line looks at some place, as a direction of length one.
 */
export function headingOf(line: number, y: number): readonly [x: number, y: number] {
  const slope = sideOf(line, y - 0.5) - sideOf(line, y + 0.5)
  const length = Math.hypot(slope, 1)

  return [slope / length, -1 / length]
}

/**
 * The middle of a line, or a rail beside it.
 */
export function lineOf(line: number, from: number, to: number, aside = 0, z = 0): Point3[] {
  const count = Math.ceil(Math.abs(to - from) / 4)

  return Array.from({ length: count + 1 }, function (_, index) {
    const y = from + ((to - from) * index) / count
    const [dx, dy] = headingOf(line, y)

    return [sideOf(line, y) - dy * aside, y + dx * aside, z]
  })
}
