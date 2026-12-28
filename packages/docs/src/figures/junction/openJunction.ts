import { translateAlong } from 'docs:figures/kit/iso-kit'
import { type JunctionPlan } from 'docs:figures/junction/geometry'
import { openFaces, sparkOn, type Pulse } from 'docs:figures/readers'
import {
  follow,
  follower,
  heatColor,
  openScene,
  openTour,
  placeCapsule,
  type Frame,
  type Light,
  type Rod,
} from 'docs:figures/scene'

/**
 * What the page can do with the figure.
 */
export interface Junction {
  readonly press: (key: number) => void
  readonly stop: () => void
}

const cool = [0.6, 0.75, 1] as const
const warm = heatColor(0.92)

/** What the browser says about each of them. */
const ways = [
  { kind: 'push', message: 'A plain link. The browser tells Router, and no component is needed.' },
  { kind: 'push', message: 'A form that searches. Its fields arrive in the address.' },
  { kind: 'traverse', message: 'The back button. The same routes run, and the scroll comes back.' },
  { kind: 'push', message: 'Your own code calls navigate, and it goes the same way.' },
] as const

/**
 * Runs the figure: four ways to go somewhere, which end in one event.
 */
export function openJunction(
  stage: HTMLElement,
  { solids, cables, out, hub, window: at }: JunctionPlan,
  report: (message: string) => void
): Junction {
  const faces = openFaces(stage)
  const pulses = new Set<
    Pulse & { readonly route: JunctionPlan['out']; readonly time: number; readonly isIn: boolean }
  >()
  const bulb = stage.querySelector('[data-bulb]')!
  const glow = follower()
  let glowUntil = 0

  function send(route: JunctionPlan['out'], time: number, isIn: boolean, onArrive: () => void) {
    pulses.add({ route, time, isIn, onArrive, start: performance.now() })
  }

  function press(key: number) {
    const { kind, message } = ways[key]!

    faces.press(key)
    report(message)
    send(cables[key]!, 720, true, function () {
      glowUntil = performance.now() + 320
      send(out, 560, false, () => faces.show(0, kind))
    })
  }

  function draw(frame: Frame): Light {
    const now = performance.now()
    const isOn = now < glowUntil
    const rods: Rod[] = []

    follow(glow, isOn ? 1 : 0, frame, isOn ? 0.22 : 1.5)

    for (const pulse of pulses) {
      const share = frame.isCalm ? 1 : (now - pulse.start) / pulse.time

      if (share >= 1) {
        pulses.delete(pulse)
        pulse.onArrive()
      } else {
        rods.push(sparkOn(pulse.route, share, true, pulse.isIn ? cool : warm))
      }
    }

    const [window = 0] = faces.draw(frame, solids.projection, translateAlong)
    const power = 0.16 + glow.at * 1.05
    const lamp: Rod = { from: [...hub, 17], to: [...hub, 34], radius: 6, color: warm, power }

    placeCapsule(bulb, solids.projection, lamp, 0.12 + glow.at * 0.88)

    return {
      rods: [lamp, ...rods],
      lamps: [
        { at: [...hub, 30], color: warm, power: power * 3 },
        { at: [at[0], at[1] + 16, 24], color: [1, 0.6, 0.3], power: window * 0.9 },
      ],
      glasses: [{ at: hub, radius: 15, bottom: 13, top: 52, color: warm, power: power * 1.3 }],
      panels: [[at, window]],
    }
  }

  const scene = openScene({
    stage,
    solids,
    draw,
    sizes: { lamps: 2, rods: 8 },
    panelSize: [62, 16],
  })
  const tour = openTour(scene, [
    [() => press(0), 4200],
    [() => press(2), 4200],
    [() => press(1), 4200],
    [() => press(3), 4200],
  ])

  return {
    press: (key) => tour.touch(() => press(key)),
    stop() {
      tour.stop()
      scene.stop()
    },
  }
}
