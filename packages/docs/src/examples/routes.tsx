import { createRouter } from '@studiolambda/router/react'
import { requireSession } from './session'
import { loadStation } from './stations'
import { Account, Bill, Home, Layout, Station } from './pages'

export const matcher = createRouter(function (route) {
  const app = route().middleware([Layout]).group()

  app('/').render(Home)
  app('/stations/:id').prefetch(loadStation).render(Station)
  app('/stops/:id').redirect(({ params }) => `/stations/${params.id}`)

  const account = app('/account').guard(requireSession).group()

  account('/').render(Account)
  account('/bills/:id').render(Bill)
})
