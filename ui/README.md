# Webtool interface

The UI uses the bundled Oranges component library. Application-specific CSS is not part of the interface.

- `shell.js` composes navigation and app structure.
- `oranges-controls.js` mounts library controls in the static templates.
- `oranges-layout.js` uses the library layout and responsive APIs on existing semantic elements.
- `oranges-dynamic.js` adopts dynamically rendered controls without replacing their event listeners.

Run `npm run build` to regenerate WebTool.html. The build verifies that the app contains no authored stylesheets. Run `npm run test:ui` for the full browser suite.
