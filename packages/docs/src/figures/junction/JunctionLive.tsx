'use client'

import { useEffect, useRef, useState } from 'react'
import { Button, Stack } from '@studiolambda/design'
import { Figure, FigureMessage } from 'docs:figures/Figure'
import { type JunctionPlan } from 'docs:figures/junction/geometry'
import { openJunction, type Junction } from 'docs:figures/junction/openJunction'
import { type Part } from 'docs:figures/parts'

/**
 * Props for the JunctionLive component.
 */
export interface JunctionLiveProps {
  /**
   * The numbers behind the drawing.
   */
  readonly plan: JunctionPlan

  /**
   * The drawing, which the server has already made.
   */
  readonly drawing: Part
  readonly view: { readonly width: number; readonly height: number }
}

/**
 * Moves and lights the drawing of the junction.
 *
 * @param props - The drawing and its numbers.
 */
export function JunctionLive({ plan, drawing, view }: JunctionLiveProps) {
  const stage = useRef<HTMLDivElement>(null)
  const junction = useRef<Junction>(null)
  const [message, setMessage] = useState('Four ways to go somewhere, and one event.')

  useEffect(
    function () {
      const opened = openJunction(stage.current!, plan, setMessage)

      junction.current = opened

      return () => opened.stop()
    },
    [plan]
  )

  function pressFrom(target: EventTarget) {
    const key = target instanceof Element ? target.closest('[data-reader]') : null

    if (key !== null) {
      junction.current?.press(Number(key.getAttribute('data-reader')))
    }

    return key !== null
  }

  return (
    <Figure
      stage={stage}
      {...drawing}
      width={view.width}
      height={view.height}
      label="Four keys, wired to one lamp and then to a screen that shows the kind of navigation."
      onClick={({ target }) => void pressFrom(target)}
      onKeyDown={function (event) {
        if ((event.key === 'Enter' || event.key === ' ') && pressFrom(event.target)) {
          event.preventDefault()
        }
      }}>
      <FigureMessage>{message}</FigureMessage>
      <Stack direction="row" gap="small" wrap>
        {['Link', 'Form', 'Back', 'Code'].map((name, key) => (
          <Button key={name} onClick={() => junction.current?.press(key)}>
            {name}
          </Button>
        ))}
      </Stack>
    </Figure>
  )
}
