import { createRouter } from '@studiolambda/router/react'
import { travel } from 'docs:figures/travel'
import { type Scenario, type Tape } from 'docs:recorder/tape'

export const lanes = ['Address', 'Page', 'Router']

const Page = () => null
const guardTime = 700
const loadTime = 1500

/**
 * Builds a table of routes whose guard and prefetch go to the tape.
 */
function openTable(tape: Tape, canEnter: boolean) {
  const work = (label: string, time: number) =>
    new Promise<ReturnType<Tape['begin']>>(function (resolve) {
      const end = tape.begin('Router', 'work', label)

      tape.after(time, () => resolve(end))
    })

  return createRouter(function (route) {
    route('/account')
      .guard(async function () {
        const end = await work('guard', guardTime)

        end(canEnter ? undefined : { kind: 'lost', label: 'guard: no' })

        if (!canEnter) {
          throw new Error('Not signed in')
        }
      })
      .prefetch(async function () {
        const end = await work('prefetch', loadTime)

        end()
      })
      .render(Page)
  })
}

/**
 * Follows a click with the table of routes, and shows what the visitor
 * sees meanwhile.
 */
function follow(tape: Tape, canEnter: boolean) {
  const matcher = openTable(tape, canEnter)
  const endAddress = tape.begin('Address', 'value', '/')
  const endPage = tape.begin('Page', 'value', 'Home')

  tape.after(1000, async function () {
    tape.mark('Page', 'Click')

    try {
      const { path } = await travel(matcher, '/account')

      endAddress()
      endPage()
      tape.begin('Address', 'value', path)
      tape.begin('Page', 'value', 'Account')
    } catch {
      tape.mark('Address', 'Nothing changed')
    }
  })
}

/**
 * The same click, with Router and without it.
 */
export const arrivals: readonly Scenario[] = [
  {
    value: 'router',
    label: 'With Router',
    duration: 5000,
    description:
      'The home page stays while the guard and the prefetch do their work. Then the address and the page change together, and the page is already complete.',
    run: (tape) => follow(tape, true),
  },
  {
    value: 'refused',
    label: 'When the guard says no',
    duration: 5000,
    description:
      'The guard throws, so the visitor stays on the home page. The private address never shows, and the back button has nothing to undo.',
    run: (tape) => follow(tape, false),
  },
  {
    value: 'address',
    label: 'Address first',
    duration: 5000,
    description:
      'What happens when a page checks and loads after it opens. The address changes at once, and then the visitor looks at an empty page until everything is there.',
    run(tape) {
      const endAddress = tape.begin('Address', 'value', '/')
      const endPage = tape.begin('Page', 'value', 'Home')

      tape.after(1000, function () {
        tape.mark('Page', 'Click')
        endAddress()
        endPage()
        tape.begin('Address', 'value', '/account')

        const endWait = tape.begin('Page', 'wait', 'Waiting')

        tape.after(guardTime + loadTime, function () {
          endWait()
          tape.begin('Page', 'value', 'Account')
        })
      })
    },
  },
]
