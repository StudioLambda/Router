# Lambda Router

A small router for React, built on the Navigation API of the browser. It checks a route and loads what it needs, and
only then changes the address. The part that matches paths is plain TypeScript and works anywhere.

```bash
npm install @studiolambda/router
```

Read the guides and the reference at [router.λ.studio](https://router.xn--wxa.studio).

## This repository

| Package                              | What it is                                       |
| ------------------------------------ | ------------------------------------------------ |
| [`packages/router`](packages/router) | The library, published as `@studiolambda/router` |
| [`packages/docs`](packages/docs)     | The documentation site                           |

```bash
npm install
npm test
npm run dev
```

It needs the Node.js version in [`.nvmrc`](.nvmrc). `npm run dev` builds the library and starts the site.

## License

[MIT](LICENSE)
