import { createRouter } from '@studiolambda/router/react'
import { extrude, iso, pathOf, solidSvg, type Point3 } from 'docs:figures/kit/iso-kit'
import {
  clamp,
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
import { travel } from 'docs:figures/travel'
import { type YardPlan } from 'docs:figures/yard/geometry'
import { headingOf, lineOf, lines, sideOf } from 'docs:figures/yard/track'

/**
 * What the page can do with the figure.
 */
export interface Yard {
  readonly go: (path: string) => void
  readonly setSession: (isOpen: boolean) => void
  readonly stop: () => void
}

/** Where the wagon waits: in the yard, for the guard, for its data and at the end. */
const home = 182
const clear = 162
const checkpoint = 16
const arrival = -150

/** How fast the wagon goes, and how fast it can change that. */
const topSpeed = 165
const push = 190

const white = [0.86, 0.92, 1] as const
const warm = heatColor(0.92)
const red = [1, 0.16, 0.07] as const
const green = [0.25, 1, 0.5] as const

const wait = (time: number) => new Promise<void>((resolve) => setTimeout(resolve, time))

const ListPage = () => null
const StationPage = () => null
const AccountPage = () => null
const pages = [ListPage, StationPage, AccountPage]

/**
 * Runs the figure. The table of routes is a real one, and the wagon does
 * what its guard, its prefetch and its redirect say.
 */
export function openYard(
  stage: HTMLElement,
  { solids, windows, mast, loader, neon }: YardPlan,
  report: (message: string) => void
): Yard {
  const { projection } = solids
  const find = <T extends Element = SVGElement>(name: string) =>
    stage.querySelector<T>(`[data-${name}]`)!
  const way = find('way')
  const car = find('car')
  const arm = find('arm')
  const tower = find('loader')
  const post = find('mast')
  const request = find('request')
  const leds = [...stage.querySelectorAll<SVGElement>('[data-led]')]
  const slots = [...stage.querySelectorAll<SVGGElement>('[data-slot]')]
  const isCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

  let isOpen = false
  let run = 0
  let page = 0
  let address = ''

  // What moves.

  const place = { y: home, speed: 0, push: 0, target: home, onArrive: () => {} }
  const side = follower(lines[1])
  const lit = follower()
  const barrier = follower()
  const stopLight = follower(0.5)
  const goLight = follower()
  const cargo = follower()
  const neonLight = follower(0.35)
  const asking = follower()
  const glows = windows.map((_, index) => follower(index === page ? 1 : 0))
  let track = 1
  let isGuiding = false
  let guard: 'idle' | 'open' | 'closed' = 'idle'
  let flashUntil = 0
  let load: { readonly start: number } | undefined
  let hasCargo = false

  function drive(y: number) {
    return new Promise<void>(function (resolve) {
      place.target = y
      place.onArrive = resolve
    })
  }

  /** Turns the letters of the board, one after the other. */
  function show(next: string) {
    slots.forEach(function (slot, index) {
      const letter = next[index] ?? ''
      const [first, second] = slot.querySelectorAll('text')

      if (letter === (address[index] ?? '') || !first || !second) {
        return
      }

      second.textContent = letter
      second.setAttribute('y', '0')
      first.setAttribute('y', '30')
      slot.append(first)

      if (!isCalm()) {
        const timing = {
          duration: 620,
          delay: index * 38,
          easing: 'cubic-bezier(0.32, 0.72, 0, 1)',
          fill: 'backwards',
        } as const

        second.animate([{ transform: 'translateY(-22px)' }, { transform: 'none' }], timing)
        first.animate(
          [{ transform: 'translateY(-30px)' }, { transform: 'translateY(-8px)' }],
          timing
        )
      }
    })
    address = next
  }

  const matcher = createRouter(function (route) {
    route('/stations').render(ListPage)

    route('/stations/:id')
      .prefetch(async function () {
        await drive(loader - 8)
        report('This page needs data, so the wagon waits until it has it. The old page stays.')
        load = { start: performance.now() }
        await wait(isCalm() ? 200 : 1500)
        load = undefined
        hasCargo = true
      })
      .render(StationPage)

    route('/account')
      .guard(async function () {
        await drive(checkpoint)
        await wait(500)

        if (!isOpen) {
          throw new Error('Not signed in')
        }

        guard = 'open'
        report('The guard lets you in, and the barrier goes up.')
        await wait(650)
      })
      .render(AccountPage)

    route('/old/:id').redirect(({ params: { id } }) => `/stations/${id}`)
  })

  async function go(path: string) {
    const current = (run += 1)
    const isCurrent = () => current === run

    /** What a newer request replaces waits forever, and that is all it does. */
    const orNever = () => (isCurrent() ? undefined : new Promise<never>(() => {}))

    guard = 'idle'
    load = undefined
    hasCargo = false
    request.textContent = path
    flashRequest()
    report(`Someone asks for ${path}. The address stays as it is.`)

    if (place.y < clear) {
      isGuiding = false
      await drive(clear + 6)
      await orNever()
    }

    try {
      const end = await travel(matcher, path, {
        async onMatch({ component }, path) {
          await orNever()

          const next = pages.indexOf(component as (typeof pages)[number])

          if (next < 0) {
            return
          }

          track = next
          isGuiding = true
          report(`The points turn to the route that fits ${path} best.`)
          await wait(isCalm() ? 0 : 750)
          await orNever()
        },
        async onRedirect(path) {
          await orNever()
          report(`An old link. Its route sends you on to ${path}, before anything shows.`)
          await wait(1300)
          await orNever()
          request.textContent = path
          flashRequest()
        },
      })

      await orNever()
      await drive(arrival)
      await orNever()
      page = pages.indexOf(end.handler.component as (typeof pages)[number])
      hasCargo = false
      flashUntil = performance.now() + 260
      show(end.path)
      report('The page is ready, so now the address changes, and the page with it.')
      await wait(1700)
    } catch {
      await orNever()
      guard = 'closed'
      report('The guard says no. You stay on the same page, with the same address.')
      await wait(1500)
    }

    await orNever()
    isGuiding = false
    await drive(home)
    await orNever()
    guard = 'idle'
  }

  let requestUntil = 0

  function flashRequest() {
    requestUntil = performance.now() + 420

    if (!isCalm()) {
      request.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease' })
    }
  }

  // Every frame.

  function move({ step, isCalm }: Frame) {
    const gap = place.target - place.y

    if (isCalm) {
      place.y = place.target
      place.speed = 0
    } else {
      // As fast as it can go and still stop there, and softer at the end.
      const limit = Math.min(topSpeed, Math.sqrt(push * Math.abs(gap)), Math.abs(gap) * 3.4)
      const wanted = clamp((Math.sign(gap) * limit - place.speed) / 0.1, -push * 1.6, push * 1.6)

      place.push += (wanted - place.push) * (1 - Math.exp(-step / 0.07))
      place.speed += place.push * step

      const [, forward] = headingOf(side.at, place.y)

      place.y += place.speed * step * Math.abs(forward)
    }

    if (Math.abs(place.target - place.y) < 0.6 && Math.abs(place.speed) < 4) {
      const { onArrive } = place

      place.onArrive = () => {}
      onArrive()
    }
  }

  let drawn = ''

  /** Draws the wagon, which turns with the line. */
  function drawCar(x: number, y: number, [dx, dy]: readonly [number, number]) {
    const key = `${x.toFixed(2)} ${y.toFixed(2)}`

    if (key === drawn) {
      return
    }

    drawn = key

    const block = (
      from: number,
      to: number,
      half: number,
      z: number,
      height: number,
      tone: 'hi' | 'mid' | 'lo',
      isLit = false
    ) =>
      solidSvg(
        extrude(
          (
            [
              [from, -half],
              [to, -half],
              [to, half],
              [from, half],
            ] as const
          ).map(([along, aside]): [number, number] => [
            x + dx * along - dy * aside,
            y + dy * along + dx * aside,
          ]),
          z,
          height,
          projection,
          { bevel: 0.6 }
        ),
        { tone, lit: isLit }
      )

    car.querySelector('[data-part=body]')!.innerHTML = [
      block(12, 17, 6, 2, 4, 'lo'),
      block(-17, -12, 6, 2, 4, 'lo'),
      block(-22, 22, 11.5, 5, 5, 'hi'),
      block(16, 22, 10, 10, 8, 'hi'),
      block(3, 16, 11.5, 10, 17, 'hi', true),
      block(-18, 0, 7.5, 10, 1.6, 'mid'),
    ].join('')
    car.querySelector('[data-part=rear]')!.innerHTML = block(-22, -19.5, 11.5, 10, 6, 'hi')

    // What is nearer goes on top, and that depends on the line.
    const next = x < -20 ? tower : x < 16 ? arm : post

    if (car.nextElementSibling !== next) {
      next.before(car)
    }
  }

  car.innerHTML = '<g data-part="body"></g><g data-part="cargo"></g><g data-part="rear"></g>'

  const bed = car.querySelector('[data-part=cargo]')!
  const [armFill, armStripes] = [...arm.children] as [SVGElement, SVGElement]

  function drawArm(share: number) {
    const angle = share * 1.36
    const at = (along: number, up: number): Point3 => [
      mast[0] - 4 - Math.cos(angle) * along - Math.sin(angle) * up,
      mast[1] + 7,
      24 + Math.sin(angle) * along - Math.cos(angle) * up * -1,
    ]
    const strip = (from: number, to: number) =>
      pathOf(
        [at(from, -1.9), at(to, -1.9), at(to, 1.9), at(from, 1.9)].map((point) =>
          iso(point, projection)
        ),
        true
      )

    armFill.setAttribute('d', strip(-3, 42))
    armStripes.setAttribute('d', [6, 18, 30].map((from) => strip(from, from + 6)).join(''))
  }

  let guided = ''

  function draw(frame: Frame): Light {
    const now = performance.now()
    const { clock } = frame

    move(frame)
    follow(side, lines[track]!, frame, 0.5)

    const { y } = place
    const x = sideOf(side.at, y)
    const heading = headingOf(side.at, y)
    const [dx, dy] = heading

    drawCar(x, y, heading)

    // The way that the points have set.
    follow(lit, isGuiding ? 1 : 0, frame, isGuiding ? 0.4 : 0.9)
    way.setAttribute('opacity', (lit.at * 0.6).toFixed(3))

    if (lit.at > 0.005 && guided !== side.at.toFixed(1)) {
      guided = side.at.toFixed(1)
      way.setAttribute(
        'd',
        pathOf(lineOf(side.at, 146, -168, 0, 1).map((point) => iso(point, projection)))
      )
    }

    follow(barrier, guard === 'open' ? 1 : 0, frame, 0.55)
    drawArm(barrier.at)
    follow(goLight, guard === 'open' ? 1 : 0, frame, 0.3)

    const blink = guard === 'closed' && !frame.isCalm ? 0.75 + 0.4 * Math.sin(now / 150) : 0.4

    follow(stopLight, guard === 'open' ? 0 : guard === 'closed' ? blink : 0.4, frame, 0.18)

    // The data falls into the wagon, and goes with it.
    follow(cargo, hasCargo || load !== undefined ? 1 : 0, frame, load ? 0.3 : 0.7)

    const drop = load === undefined ? 1 : ease((now - load.start - 250) / 900)
    const isBeside = cargo.at > 0.004
    const base: Point3 = [x - dx * 8, y - dy * 8, mix(58, 13, hasCargo ? 1 : drop)]
    const capsule: Rod = {
      from: base,
      to: [base[0], base[1], base[2] + 9],
      radius: 5,
      color: warm,
      power: cargo.at,
    }

    placeCapsule(bed, projection, capsule, isBeside ? clamp(cargo.at * 1.6) : 0)

    // The board is brightest when it changes.
    const isFlash = now < flashUntil

    follow(neonLight, isFlash ? 1.3 : 0.3, frame, isFlash ? 0.2 : 1.3)
    follow(asking, now < requestUntil ? 1 : 0.25, frame, 0.4)
    glows.forEach((glow, index) => follow(glow, index === page ? 1 : 0, frame, 0.8))

    leds.forEach(function (led, index) {
      const wave = 0.5 + 0.5 * Math.sin(clock * (5 + index * 1.7) + index * 2.3)
      const isBusy = led.dataset.led === 'loader' && load !== undefined

      led.style.opacity = (led.dataset.led === 'request' ? asking.at : isBusy ? wave : 0.2).toFixed(
        2
      )
    })

    const nose = (along: number, z = 14): Point3 => [x + dx * along, y + dy * along, z]
    const isMoving = clamp(Math.abs(place.speed) / 60)
    const beam = 0.5 + 0.5 * isMoving
    const light = (z: number, color: Rod['color'], power: number): Rod => ({
      from: [mast[0], mast[1] + 7, z - 1.2],
      to: [mast[0], mast[1] + 7, z + 1.2],
      radius: 3.4,
      color,
      power,
    })

    return {
      mover: [x, y, dx, dy],
      rods: [
        capsule,
        // The lamp of the wagon, and its beam.
        {
          from: nose(66, 6),
          to: nose(24),
          radius: 3.6,
          color: white,
          power: beam * 0.8,
          isSpark: true,
        },
        light(66, red, stopLight.at),
        light(52, green, goLight.at),
        {
          from: neon[0],
          to: neon[1],
          radius: 1.1,
          color: warm,
          power: neonLight.at,
          isMatte: true,
        },
      ],
      lamps: [
        { at: nose(38, 22), color: white, power: beam * 1.5 },
        { at: [base[0], base[1], base[2] + 6], color: warm, power: cargo.at * 2.4 },
        {
          at: [mast[0] - 4, mast[1] + 18, 58],
          color: guard === 'open' ? green : red,
          power: Math.max(goLight.at, stopLight.at ** 2 * 1.3) * 0.9,
        },
        { at: [0, neon[0][1] + 34, 84], color: warm, power: neonLight.at * 1.5 },
        ...glows.map((glow, index) => ({
          at: [windows[index]![0], windows[index]![1] + 16, 20] as Point3,
          color: [1, 0.62, 0.32] as const,
          power: glow.at * 2.1,
        })),
      ],
      panels: windows.map((at, index) => [at, 0.05 + glows[index]!.at * 1.7] as const),
    }
  }

  const scene = openScene({
    stage,
    solids,
    draw,
    sizes: { lamps: 7, rods: 5, panels: 3 },
    panelSize: [18, 9],
    mover: [
      [
        [-22, -11.5, 3],
        [22, 11.5, 10],
      ],
      [
        [3, -11.5, 10],
        [16, 11.5, 27],
      ],
      [
        [16, -10, 10],
        [22, 10, 18],
      ],
    ],
  })

  show('/stations')
  request.textContent = '–'

  const start = (path: string) => void go(path)
  const tour = openTour(scene, [
    [() => start('/stations/7'), 11_500],
    [() => start('/account'), 9000],
    [() => start('/old/12'), 12_500],
    [() => start('/stations'), 9500],
  ])

  return {
    go: (path) => tour.touch(() => start(path)),
    setSession(isNowOpen) {
      isOpen = isNowOpen
      tour.touch(() => start('/account'))
    },
    stop() {
      run += 1
      tour.stop()
      scene.stop()
    },
  }
}
