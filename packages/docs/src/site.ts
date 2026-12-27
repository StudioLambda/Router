/**
 * What this site is about, used by everything around the pages.
 */
export const site = {
  name: 'λ Router',
  tagline: 'Routes for React on the Navigation API',
  description:
    'A small router for React, built on the Navigation API of the browser. Guard a route, load what it needs, and only then change the address.',
  url: 'https://router.xn--wxa.studio',
  source: 'https://github.com/StudioLambda/Router',
  package: 'https://www.npmjs.com/package/@studiolambda/router',
  sibling: { name: 'λ Query', url: 'https://query.xn--wxa.studio' },
}

/**
 * The guides by subject, by the name of their file, in reading order.
 */
export const order = [
  { title: 'Start', names: ['getting-started', 'patterns', 'routes', 'layouts'] },
  { title: 'Moving around', names: ['navigation', 'search-params', 'forms', 'redirects'] },
  { title: 'Before a page', names: ['guards', 'prefetching', 'loading', 'errors'] },
  { title: 'In depth', names: ['server-rendering', 'browsers', 'testing', 'matcher'] },
  { title: 'Reference', names: ['routes-reference', 'react-reference'] },
]
