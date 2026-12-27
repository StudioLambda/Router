/**
 * Something that happened during a navigation.
 */
export interface Entry {
  readonly id: number
  readonly title: string

  /**
   * The part of Router that did it.
   */
  readonly source: string
}

/**
 * How many entries fit beside the page.
 */
const limit = 5

const listeners = new Set<() => void>()
let entries: readonly Entry[] = []
let count = 0

/**
 * Adds an entry on top of the others.
 */
export function addEntry(source: string, title: string) {
  count += 1
  entries = [{ id: count, source, title }, ...entries].slice(0, limit)
  listeners.forEach((listener) => listener())
}

/**
 * Reads the last entries, for `useSyncExternalStore`.
 */
export function getEntries() {
  return entries
}

/**
 * Listens to new entries, for `useSyncExternalStore`.
 */
export function subscribe(listener: () => void) {
  listeners.add(listener)

  return () => void listeners.delete(listener)
}
