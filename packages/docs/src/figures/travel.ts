import { type Matcher } from '@studiolambda/router'
import { type Handler } from '@studiolambda/router/react'

/**
 * What a figure does at each step.
 */
export interface TravelSteps {
  readonly onMatch?: (handler: Handler, path: string) => void | Promise<void>
  readonly onRedirect?: (path: string) => void | Promise<void>
}

/**
 * Goes through a table of routes as Router does before the address
 * changes: it finds the route, asks its guard and runs its prefetch,
 * which can send it somewhere else. The figures use it because the real
 * one would change the address of this page.
 *
 * @returns Where it ends.
 * @throws What the guard or the prefetch threw.
 */
export async function travel(
  matcher: Matcher<Handler>,
  path: string,
  { onMatch, onRedirect }: TravelSteps = {}
): Promise<{ readonly path: string; readonly handler: Handler }> {
  const match = matcher.match(path)

  if (match === null) {
    throw new Error(`Nothing matches ${path}`)
  }

  const { handler, params } = match
  const context = { params, url: new URL(path, 'https://example.com') }
  let target: string | undefined

  await onMatch?.(handler, path)
  await handler.guard?.(context)
  await handler.prefetch?.({
    ...context,
    controller: {
      redirect: (url) => void (target = String(url)),
      addHandler: () => undefined,
    },
  })

  if (target === undefined) {
    return { path, handler }
  }

  await onRedirect?.(target)

  return travel(matcher, target, { onMatch, onRedirect })
}
