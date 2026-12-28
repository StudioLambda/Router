'use client'

import { Recorder } from 'docs:recorder/Recorder'
import { arrivals, lanes } from 'docs:recorder/scenarios'

/**
 * Records what a visitor sees after a click.
 */
export function ArrivalRecorder() {
  return <Recorder label="What happens" lanes={lanes} scenarios={arrivals} />
}
