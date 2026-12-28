import {
  Button,
  DescriptionItem,
  DescriptionList,
  Grid,
  Heading,
  Link,
  Section,
  Stack,
  Table,
  Text,
} from '@studiolambda/design'
import { Code } from 'docs:components/Code'
import mainCode from 'docs:examples/main.tsx?raw'
import menuCode from 'docs:examples/Menu.tsx?raw'
import routesCode from 'docs:examples/routes.tsx?raw'
import { Junction } from 'docs:figures/junction/Junction'
import { Sorter } from 'docs:figures/sorter/Sorter'
import { Yard } from 'docs:figures/yard/Yard'
import { groups } from 'docs:guides'
import { ArrivalRecorder } from 'docs:recorder/ArrivalRecorder'

/**
 * Text beside its code, where there is room for both.
 */
const columns = { base: 1, wide: '2:3' } as const
const gap = { base: 'large', wide: 'huge' } as const

/**
 * Renders the way in: the library at work, what it does best with the
 * code or a figure for it, and every guide.
 */
export function HomePage() {
  return (
    <Stack gap="section">
      <section className="hero">
        <Stack gap="large" className="hero-text">
          <Stack gap="medium">
            <Heading level={1} size="display">
              Ready before the address changes
            </Heading>
            <Text tone="soft">
              Router is a small router for React, built on the Navigation API of the browser. It
              checks a route and loads what it needs, and only then moves there.
            </Text>
          </Stack>
          <Stack direction="row" gap="small" wrap>
            <Button size="large" variant="solid" href="/guides/getting-started/">
              Get started
            </Button>
            <Button size="large" href="/guides/routes-reference/">
              Reference
            </Button>
          </Stack>
        </Stack>
        <Yard />
      </section>

      <Grid as="section" columns={columns} gap={gap}>
        <Section
          title="One table for every route"
          description="A path, what to do on the way, and what to render. A group shares its path, its layout and its checks with every route inside, so a private part of the app is private once."
          actions={<Button href="/guides/routes/">Defining routes</Button>}
        />
        <Code file="routes.tsx" code={routesCode} />
      </Grid>

      <Section
        title="Three steps to a page"
        description="Each navigation takes them in this order. When one fails, the visitor stays where they were, with the old page and the old address."
        actions={<Button href="/guides/guards/">Guards</Button>}
        gap="huge">
        <ArrivalRecorder />
        <DescriptionList>
          <DescriptionItem
            term={
              <>
                Check, with <code>guard</code>
              </>
            }>
            Decides whether the visitor may enter. It also runs when the app opens on that address.
          </DescriptionItem>
          <DescriptionItem
            term={
              <>
                Load, with <code>prefetch</code>
              </>
            }>
            Warms up the data and the code of the page. A link can start it early, when the pointer
            arrives or the link comes into view.
          </DescriptionItem>
          <DescriptionItem
            term={
              <>
                Show, with <code>render</code>
              </>
            }>
            The address changes and React renders the page in a transition, so the old one stays
            until the new one can be seen.
          </DescriptionItem>
        </DescriptionList>
      </Section>

      <Grid as="section" columns={{ base: 1, wide: 2 }} gap={gap}>
        <Stack gap="large">
          <Section
            title="Every link already works"
            description="The browser tells Router about each navigation, whoever started it: a plain link, a form, the back button or your own code. Link only adds the extras."
            actions={<Button href="/guides/navigation/">Links and navigation</Button>}
          />
          <Code file="Menu.tsx" code={menuCode} />
        </Stack>
        <div className="plate">
          <Junction />
        </div>
      </Grid>

      <Section
        title="The best fit wins"
        description="The part that reads paths is plain TypeScript, under 1 kB compressed. The most specific pattern wins, in whatever order you add them. Use it in a server, a worker or a command."
        actions={<Button href="/guides/matcher/">The matcher on its own</Button>}
        gap="huge">
        <div className="plate plate-wide">
          <Sorter />
        </div>
      </Section>

      <Section
        title="Now with the real thing"
        description="This small app runs on Router, inside this page. Open a station, follow an old link, and try your account before and after you sign in."
        actions={<Button href="/guides/getting-started/">Build one</Button>}
        gap="huge">
        <iframe
          className="demo"
          src="/demo/"
          loading="lazy"
          title="A small app that runs on Router"
        />
      </Section>

      <Section
        title="What the browser has to know"
        description="Router leaves history, scroll, focus and forms to the browser, and that is why it is small. It is also why it needs a recent one."
        actions={<Button href="/guides/browsers/">Browser support</Button>}
        gap="huge">
        <Table caption="First version of each browser">
          <thead>
            <tr>
              <th scope="col">What</th>
              <th scope="col">Chrome and Edge</th>
              <th scope="col">Firefox</th>
              <th scope="col">Safari</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Pages, links and history</th>
              <td>102</td>
              <td>147</td>
              <td>26.2</td>
            </tr>
            <tr>
              <th scope="row">Guards, prefetch and redirects</th>
              <td>141</td>
              <td>147</td>
              <td>27.3</td>
            </tr>
          </tbody>
        </Table>
      </Section>

      <Section
        id="start"
        titleSize="title"
        title="Two steps to start"
        description="The React part is under 6 kB compressed, with no dependencies. It needs React 19.2 or later."
        gap="huge">
        <Stack gap="medium">
          <Code file="Terminal" code="npm install @studiolambda/router" language="bash" />
          <Code file="main.tsx" code={mainCode} />
        </Stack>
      </Section>

      <Section title="Every guide" gap="huge">
        <Grid columns={{ base: 1, medium: 2, wide: 5 }} gap="huge">
          {groups.map(({ title, guides }) => (
            <Stack key={title} gap="medium">
              <Heading level={3} size="body">
                {title}
              </Heading>
              <Stack as="ul" gap="small" className="index">
                {guides.map(({ path, title }) => (
                  <Text as="div" key={path}>
                    <Link variant="standalone" href={path}>
                      {title}
                    </Link>
                  </Text>
                ))}
              </Stack>
            </Stack>
          ))}
        </Grid>
      </Section>
    </Stack>
  )
}
