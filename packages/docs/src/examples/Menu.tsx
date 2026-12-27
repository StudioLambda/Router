import { Link, useIsPending } from '@studiolambda/router/react'

export function Menu() {
  const isPending = useIsPending()

  return (
    <nav aria-busy={isPending}>
      {/* A plain link is enough. */}
      <a href="/">Home</a>

      {/* This one loads its page when the pointer arrives. */}
      <Link href="/stations/7" prefetch="hover">
        Station 7
      </Link>
    </nav>
  )
}
