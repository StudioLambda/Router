import { type PrefetchContext } from '@studiolambda/router/react'

export async function loadStation({ params }: PrefetchContext) {
  await fetch(`/api/stations/${params.id}`)
}
