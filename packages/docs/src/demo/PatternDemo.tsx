'use client'

import { useState } from 'react'
import { Box, Field, Input, Item, Stack, Text } from '@studiolambda/design'
import { createMatcher } from '@studiolambda/router'

const patterns = ['/', '/stations', '/stations/nearby', '/stations/:id', '/files/*path']
const matcher = createMatcher<string>()

patterns.forEach((pattern) => matcher.register(pattern, pattern))

/**
 * Renders a list of patterns, and marks the one that an address matches.
 */
export function PatternDemo() {
  const [path, setPath] = useState('/stations/7')
  const match = matcher.match(path)
  const params = Object.entries(match?.params ?? {})

  return (
    <Box surface="card">
      <Stack gap="large">
        <Field label="Path">
          <Input
            value={path}
            spellCheck={false}
            autoCapitalize="none"
            autoComplete="off"
            onChange={({ currentTarget: { value } }) => setPath(value)}
          />
        </Field>
        <Stack gap="small">
          {patterns.map((pattern) => (
            <Item
              key={pattern}
              size="small"
              title={<code>{pattern}</code>}
              actions={pattern === match?.handler ? 'Matches' : undefined}
              flush
            />
          ))}
        </Stack>
        <Text size="small" tone="soft" aria-live="polite">
          {match === null && 'No pattern matches.'}
          {match !== null && params.length === 0 && 'It has no parameters.'}
          {params.map(([name, value]) => `${name} is “${value}”.`)}
        </Text>
      </Stack>
    </Box>
  )
}
