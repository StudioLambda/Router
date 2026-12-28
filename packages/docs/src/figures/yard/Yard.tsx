import { YardLive } from 'docs:figures/yard/YardLive'
import { drawing, view, yard } from 'docs:figures/yard/geometry'

/**
 * Renders Router as a railway yard. The points find the route, a barrier
 * is its guard, a loader is its prefetch, and the board with the address
 * changes only when the wagon arrives.
 */
export function Yard() {
  return <YardLive plan={yard} drawing={drawing} view={view} />
}
