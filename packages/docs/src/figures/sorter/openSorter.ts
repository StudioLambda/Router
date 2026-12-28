import { createMatcher } from '@studiolambda/router'
import {
  ease,
  follow,
  follower,
  heatColor,
  mix,
  openScene,
  openTour,
  placeCapsule,
  type Frame,
  type Light,
  type Rod,
} from 'docs:figures/scene'
import { type SorterPlan } from 'docs:figures/sorter/geometry'

/**
 * What the page can do with the figure.
 */
export interface Sorter {
  readonly match: (path: string) => void
  readonly stop: () => void
}

/**
 * What the figure tells the page.
 */
export interface SorterReport {
  readonly path: string
  readonly message: string
}

const duration = 2400
const cool = [0.6, 0.75, 1] as const
const warm = heatColor(0.95)

const split = (path: string) => path.split('/').filter(Boolean)

/**
 * How many parts of a pattern a path gets through, and whether it gets to
 * the end of it.
 */
function tryPattern(pattern: string, path: string) {
  const names = split(pattern)
  const values = split(path)

  for (const [index, name] of names.entries()) {
    if (name.startsWith('*') && index < values.length) {
      return { passed: names.length, isFit: true }
    }

    if (index >= values.length || (!name.startsWith(':') && name !== values[index])) {
      return { passed: index, isFit: false }
    }
  }

  return { passed: names.length, isFit: names.length === values.length }
}

/**
 * Runs the figure: a path tries every pattern at once, and the matcher of
 * the library says which one of those that fit wins.
 */
export function openSorter(
  stage: HTMLElement,
  { solids, start, top, lampX, rows, cells }: SorterPlan,
  patterns: readonly string[],
  report: (report: SorterReport) => void
): Sorter {
  const matcher = createMatcher<string>()

  patterns.forEach((pattern) => matcher.register(pattern, pattern))

  const lanes = patterns.map((pattern) => ({
    pattern,
    trail: follower(),
    spark: follower(),
    lamp: follower(),
    end: start,
    isFit: false,
    isWinner: false,
  }))
  const bulbs = [...stage.querySelectorAll('[data-bulb]')]
  let startedAt = -Infinity
  let isMatching = false

  function match(path: string) {
    const found = matcher.match(path)

    for (const lane of lanes) {
      const { passed, isFit } = tryPattern(lane.pattern, path)

      lane.isFit = isFit
      lane.isWinner = found?.handler === lane.pattern
      // It stops at the part that does not fit, or after the last one.
      lane.end = isFit ? lampX - 12 : cells[passed]![1] + 3
      lane.trail.at = 0
      lane.trail.speed = 0
    }

    startedAt = performance.now()
    isMatching = true

    const fits = lanes.filter(({ isFit }) => isFit)
    const values = Object.entries(found?.params ?? {}).map(
      ([name, value]) => `${name} is “${value}”`
    )

    report({
      path,
      message:
        found === null
          ? 'Nothing fits, so Router shows its page for that.'
          : fits.length > 1
            ? `${fits.map(({ pattern }) => pattern).join(' and ')} both fit. The exact name wins.`
            : [`Only ${found.handler} fits`, ...values].join(', and ') + '.',
    })
  }

  function draw(frame: Frame): Light {
    const age = (performance.now() - startedAt) / duration
    const share = frame.isCalm ? 1 : ease(age)
    const head = mix(start, lampX - 12, share)
    const isDone = age > 0.86 || frame.isCalm

    const lit = lanes.map(function (lane, index) {
      const y = rows[index]!
      const isStopped = head >= lane.end - 1 && !lane.isFit
      const isRunning = isMatching && !isStopped
      const level = !isRunning ? 0 : !isDone ? 0.55 : lane.isWinner ? 1 : 0.16

      follow(lane.trail, level, frame, isStopped ? 0.9 : 0.35)
      follow(lane.spark, isRunning && !isDone ? 1 : 0, frame, isStopped ? 0.35 : 0.2)
      follow(
        lane.lamp,
        isMatching && isDone && lane.isFit ? (lane.isWinner ? 1 : 0.16) : 0,
        frame,
        0.5
      )

      const at = Math.min(head, lane.end)
      const z = top + 2.4
      const trail: Rod = {
        from: [start + 2, y, z],
        to: [Math.max(at, start + 3), y, z],
        radius: 1.2,
        color: lane.isWinner && isDone ? warm : cool,
        power: lane.trail.at,
        isMatte: true,
      }
      const spark: Rod = {
        from: [Math.max(at - 34, start), y, z],
        to: [at, y, z],
        radius: 3.2,
        color: cool,
        power: lane.spark.at,
        isSpark: true,
        isMatte: true,
      }
      const lamp: Rod = {
        from: [lampX, y, 12],
        to: [lampX, y, 23],
        radius: 4.6,
        color: warm,
        power: 0.07 + lane.lamp.at * 1.05,
      }

      placeCapsule(bulbs[index]!, solids.projection, lamp, 0.12 + lane.lamp.at * 0.88)

      return { trail, spark, lamp }
    })

    return {
      rods: lit.flatMap(({ trail, spark, lamp }) => [trail, spark, lamp]),
      lamps: lit.flatMap(({ spark, lamp }, index) => [
        { at: [lampX, rows[index]!, 34], color: warm, power: lamp.power * 2.4 },
        { at: [spark.to[0], spark.to[1], top + 12], color: cool, power: spark.power * 0.6 },
      ]),
      glasses: lit.map(({ lamp }, index) => ({
        at: [lampX, rows[index]!],
        radius: 9.5,
        bottom: 7,
        top: 36,
        color: warm,
        power: lamp.power * 1.4,
      })),
    }
  }

  const scene = openScene({ stage, solids, draw, sizes: { lamps: 10, rods: 15, glasses: 5 } })
  const tour = openTour(scene, [
    [() => match('/stations/nearby'), 6200],
    [() => match('/stations/7'), 5600],
    [() => match('/files/photos/2026'), 5600],
    [() => match('/about'), 5200],
  ])

  return {
    match: (path) => tour.touch(() => match(path)),
    stop() {
      tour.stop()
      scene.stop()
    },
  }
}
