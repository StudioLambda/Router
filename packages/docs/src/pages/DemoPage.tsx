import { RouterDemo } from 'docs:demo/RouterDemo'

/**
 * Renders the demo alone. The first page of the site shows it in a frame,
 * because its app takes over every navigation of its document.
 */
export function DemoPage() {
  return <RouterDemo />
}
