import { addEntry } from './history'

/**
 * A place that has bikes.
 */
export interface Station {
  readonly id: string
  readonly name: string
  readonly bikes: number
}

/**
 * The stations of the demo.
 */
export const stations: readonly Station[] = [
  { id: '7', name: 'Plaça de Sant Pere', bikes: 8 },
  { id: '12', name: 'Passeig de Gràcia', bikes: 3 },
  { id: '31', name: 'Barceloneta', bikes: 14 },
]

const answers = new Map<string, Promise<Station | undefined>>()

/**
 * Takes the place of a server, which needs 700 ms to answer.
 */
async function answer(id: string) {
  addEntry('prefetch', `Loading station ${id}`)
  await new Promise((resolve) => setTimeout(resolve, 700))
  addEntry('prefetch', `Station ${id} is here`)

  return stations.find((station) => station.id === id)
}

/**
 * Loads a station once, and keeps the answer.
 */
export function loadStation(id: string) {
  const station = answers.get(id) ?? answer(id)

  answers.set(id, station)

  return station
}
