import { type GuardContext } from '@studiolambda/router/react'

const session = { isOpen: false }

export function requireSession({ url }: GuardContext) {
  if (!session.isOpen) {
    throw new Error(`Sign in to see ${url.pathname}`)
  }
}
