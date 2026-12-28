import { SorterLive } from 'docs:figures/sorter/SorterLive'
import { drawing, patterns, sorter, view } from 'docs:figures/sorter/geometry'

/**
 * Renders the matcher as a sorter: a path runs along every pattern at
 * once, and lights the lamp of the one that wins.
 */
export function Sorter() {
  return <SorterLive plan={sorter} patterns={patterns} drawing={drawing} view={view} />
}
