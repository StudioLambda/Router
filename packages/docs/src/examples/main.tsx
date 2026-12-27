import { createRoot } from 'react-dom/client'
import { createRouter, Router } from '@studiolambda/router/react'

const matcher = createRouter(function (route) {
  route('/').render(() => <h1>Home</h1>)
  route('/about').render(() => <h1>About</h1>)
})

createRoot(document.getElementById('root')!).render(<Router matcher={matcher} />)
