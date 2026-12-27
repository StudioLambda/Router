'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Suspense, use, useRef, useState, useSyncExternalStore } from 'react'
import { browser } from 'react-dom'
import { ErrorBoundary } from 'react-error-boundary'
import {
  Box,
  Button,
  Grid,
  Heading,
  Item,
  NavigationLink,
  Skeleton,
  Stack,
  Switch,
  Text,
} from '@studiolambda/design'
import {
  createRouter,
  Router,
  useActiveLinkProps,
  useBack,
  useForward,
  useParams,
  usePathname,
  usePrefetchEffect,
  type MiddlewareProps,
} from '@studiolambda/router/react'
import { addEntry, getEntries, subscribe, type Entry } from './history'
import { loadStation, stations, type Station } from './stations'

const session = { isOpen: false }
const none: readonly Entry[] = []

/**
 * Renders a link of the menu, which knows whether its page is open.
 */
function MenuLink({ href, children }: { readonly href: string; readonly children: string }) {
  const { props } = useActiveLinkProps(href)

  return (
    <NavigationLink href={href} {...props}>
      {children}
    </NavigationLink>
  )
}

/**
 * Renders the browser around every page: its two buttons, the address
 * and the menu of the app.
 */
function Layout({ children }: MiddlewareProps) {
  const pathname = usePathname()
  const { back, canGoBack } = useBack()
  const { forward, canGoForward } = useForward()

  return (
    <Stack gap="medium">
      <Stack direction="row" gap="small" align="center">
        <Button
          variant="bare"
          icon={<ArrowLeft size={18} />}
          label="Back"
          disabled={!canGoBack}
          onClick={() => void back().finished?.catch(() => undefined)}
        />
        <Button
          variant="bare"
          icon={<ArrowRight size={18} />}
          label="Forward"
          disabled={!canGoForward}
          onClick={() => void forward().finished?.catch(() => undefined)}
        />
        <Text size="small" tone="soft">
          <code>{pathname}</code>
        </Text>
      </Stack>
      <Box surface="float" padding={{ base: 'medium', medium: 'large' }} className="demo-page">
        <Stack gap="large">
          <Stack direction="row" gap="small" wrap>
            <MenuLink href="/demo/">Stations</MenuLink>
            <MenuLink href="/demo/account">Account</MenuLink>
            <MenuLink href="/demo/old/12">An old link</MenuLink>
          </Stack>
          {children}
        </Stack>
      </Box>
    </Stack>
  )
}

/**
 * Renders a station of the list. Its data loads when the pointer arrives.
 */
function StationLink({ id, name }: Station) {
  const ref = useRef<HTMLDivElement>(null)
  const href = `/demo/stations/${id}`

  usePrefetchEffect(ref, { href, on: 'hover' })

  return <Item ref={ref} title={name} description={`Station ${id}`} href={href} flush />
}

/**
 * Renders the first page of the app.
 */
function StationsPage() {
  return (
    <Stack gap="small">
      {stations.map((station) => (
        <StationLink key={station.id} {...station} />
      ))}
    </Stack>
  )
}

/**
 * Renders the page of a station, which the route has already loaded.
 */
function StationPage() {
  const { id = '' } = useParams()
  const station = use(loadStation(id))

  return (
    <Stack gap="small">
      <Heading level={2}>{station?.name ?? 'No such station'}</Heading>
      <Text tone="soft">{station?.bikes ?? 0} bikes left</Text>
    </Stack>
  )
}

/**
 * Renders the page that needs a session.
 */
function AccountPage() {
  return (
    <Stack gap="small">
      <Heading level={2}>Your account</Heading>
      <Text tone="soft">The guard let you in.</Text>
    </Stack>
  )
}

const matcher = createRouter(function (route) {
  const app = route('/demo').middleware([Layout]).group()

  app('/').render(StationsPage)

  app('/stations/:id')
    .prefetch(async ({ params: { id = '' } }) => void (await loadStation(id)))
    .render(StationPage)

  app('/account')
    .guard(function () {
      addEntry('guard', session.isOpen ? 'You may pass' : 'You are not signed in')

      if (!session.isOpen) {
        throw new Error('Not signed in')
      }
    })
    .render(AccountPage)

  app('/old/:id').redirect(function ({ params: { id } }) {
    addEntry('redirect', `Station ${id} has moved`)

    return `/demo/stations/${id}`
  })
})

/**
 * Tells that the address did not change. A navigation that another one
 * replaces also ends here, and that is no news.
 */
function onNavigateError(error: unknown) {
  if (error instanceof DOMException && error.name === 'AbortError') {
    return
  }

  addEntry('onNavigateError', 'Nothing changed')
}

/**
 * Tells that the new page is there.
 */
function onNavigateSuccess() {
  addEntry('onNavigateSuccess', `Now at ${window.location.pathname}`)
}

/**
 * Renders the app of the demo, in browsers that can run it.
 */
function App() {
  use(browser('The app needs the address of the browser.'))

  if (!('navigation' in window)) {
    return <Text>Your browser does not have the Navigation API yet.</Text>
  }

  return (
    <ErrorBoundary fallback={<Button href="/demo/">Start the demo again</Button>}>
      <Router
        matcher={matcher}
        onNavigateSuccess={onNavigateSuccess}
        onNavigateError={onNavigateError}
      />
    </ErrorBoundary>
  )
}

/**
 * Renders the library at work: a small app with its own address, and
 * what happens on the way from one page to the next.
 */
export function RouterDemo() {
  const entries = useSyncExternalStore(subscribe, getEntries, () => none)
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Box surface="card">
      <Grid columns={{ base: 1, wide: '3:2' }} gap={{ base: 'large', wide: 'huge' }}>
        <Suspense fallback={<Skeleton className="demo-app" />}>
          <App />
        </Suspense>
        <Stack gap="large" justify="between">
          <Stack gap="small" className="history">
            <Heading level={2} size="body">
              What happened
            </Heading>
            {entries.length === 0 && (
              <Text size="small" tone="soft">
                Open a station, or try your account.
              </Text>
            )}
            {entries.map(({ id, title, source }) => (
              <Item key={id} size="small" title={title} actions={<code>{source}</code>} flush />
            ))}
          </Stack>
          <Switch
            checked={isOpen}
            onChange={function ({ currentTarget: { checked } }) {
              session.isOpen = checked
              setIsOpen(checked)
            }}>
            Signed in
          </Switch>
        </Stack>
      </Grid>
    </Box>
  )
}
