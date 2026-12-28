# Panel layout generator

[View the demo](https://panel-layout-generator.netlify.app/)

Simple front-end web app for planning acoustic panel installations. The
generator avoids matching adjacent colours while distributing the available
panels in proportion to their quantities. Colours can be added or removed, and
their available quantities can be adjusted at any time.

Built with Vue 3, Pinia, TypeScript, and Vite.

## Local development

Use Node.js 26, the version in `.node-version` used by CI and Netlify.
Node.js 24.15 or later in the 24.x series also works.

```sh
npm ci
npm run dev
```

Run the complete validation suite before opening a pull request:

```sh
npm run check
```

Other useful commands are `npm run test:watch`, `npm run test:coverage`, and
`npm run format`.

For VS Code, install the
[Vue - Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar)
extension.

## License

This project is licensed under the MIT License.

## Contributions

Panel layout generator is an open-source project; contributions are welcome.

## Author

Created and maintained by Ryan Voitiskis.

[ryanvoitiskis.com](https://ryanvoitiskis.com) | [ryanvoitiskis@pm.me](mailto:ryanvoitiskis@pm.me) | [GitHub](https://github.com/ryan-voitiskis)
