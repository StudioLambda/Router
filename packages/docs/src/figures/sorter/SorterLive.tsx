'use client'

import { useEffect, useRef, useState } from 'react'
import { Field, Input } from '@studiolambda/design'
import { Figure, FigureMessage } from 'docs:figures/Figure'
import { type Part } from 'docs:figures/parts'
import { type SorterPlan } from 'docs:figures/sorter/geometry'
import { openSorter, type Sorter } from 'docs:figures/sorter/openSorter'

/**
 * Props for the SorterLive component.
 */
export interface SorterLiveProps {
  /**
   * The numbers behind the drawing.
   */
  readonly plan: SorterPlan
  readonly patterns: readonly string[]

  /**
   * The drawing, which the server has already made.
   */
  readonly drawing: Part
  readonly view: { readonly width: number; readonly height: number }
}

/**
 * Lights the drawing of the sorter, for the path that the visitor writes.
 *
 * @param props - The drawing and its numbers.
 */
export function SorterLive({ plan, patterns, drawing, view }: SorterLiveProps) {
  const stage = useRef<HTMLDivElement>(null)
  const sorter = useRef<Sorter>(null)
  const [{ path, message }, setReport] = useState({
    path: '/stations/nearby',
    message: 'Five patterns, and one path that tries them all.',
  })

  useEffect(
    function () {
      const opened = openSorter(stage.current!, plan, patterns, setReport)

      sorter.current = opened

      return () => opened.stop()
    },
    [plan, patterns]
  )

  return (
    <Figure
      stage={stage}
      {...drawing}
      width={view.width}
      height={view.height}
      label={`Five lanes, one for each pattern: ${patterns.join(', ')}. Each has a lamp at its end.`}>
      <FigureMessage>{message}</FigureMessage>
      <Field label="Path" className="figure-field">
        <Input
          value={path}
          spellCheck={false}
          autoCapitalize="none"
          autoComplete="off"
          onChange={({ currentTarget }) => sorter.current?.match(currentTarget.value)}
        />
      </Field>
    </Figure>
  )
}
