'use client'

import { useEffect, useRef, useState } from 'react'
import { Button, Stack, Switch } from '@studiolambda/design'
import { Figure, FigureMessage } from 'docs:figures/Figure'
import { type Part } from 'docs:figures/parts'
import { type YardPlan } from 'docs:figures/yard/geometry'
import { openYard, type Yard } from 'docs:figures/yard/openYard'

/**
 * Props for the YardLive component.
 */
export interface YardLiveProps {
  /**
   * The numbers behind the drawing.
   */
  readonly plan: YardPlan

  /**
   * The drawing, which the server has already made.
   */
  readonly drawing: Part
  readonly view: { readonly width: number; readonly height: number }
}

const paths = ['/stations/7', '/stations', '/account', '/old/12']

/**
 * Moves and lights the drawing of the yard, and says what Router is doing.
 *
 * @param props - The drawing and its numbers.
 */
export function YardLive({ plan, drawing, view }: YardLiveProps) {
  const stage = useRef<HTMLDivElement>(null)
  const yard = useRef<Yard>(null)
  const [message, setMessage] = useState('Pick an address, and follow it to its page.')

  useEffect(
    function () {
      const opened = openYard(stage.current!, plan, setMessage)

      yard.current = opened

      return () => opened.stop()
    },
    [plan]
  )

  return (
    <Figure
      stage={stage}
      {...drawing}
      width={view.width}
      height={view.height}
      label="A small railway yard. One line splits into three, one for each route, and a board over them shows the address. A wagon goes from the yard to the page.">
      <FigureMessage>{message}</FigureMessage>
      <Stack direction="row" gap="small" wrap>
        {paths.map((path) => (
          <Button key={path} onClick={() => yard.current?.go(path)}>
            {path}
          </Button>
        ))}
      </Stack>
      <Switch onChange={({ currentTarget }) => yard.current?.setSession(currentTarget.checked)}>
        Signed in
      </Switch>
    </Figure>
  )
}
