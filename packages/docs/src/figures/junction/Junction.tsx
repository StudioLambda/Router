import { JunctionLive } from 'docs:figures/junction/JunctionLive'
import { drawing, junction, view } from 'docs:figures/junction/geometry'

/**
 * Renders the ways to go somewhere, which all end in the same event.
 */
export function Junction() {
  return <JunctionLive plan={junction} drawing={drawing} view={view} />
}
