# Oranges

Webtool uses the bundled Oranges UI library. The application ships no authored stylesheets. Navigation, buttons, fields, surfaces, typography, responsive layouts and sizing are owned by the library. Existing semantic elements are adopted using the layout API so their application event handlers and state remain intact.

Run `npm run build` to generate the single-file app. The build rejects application stylesheets and stylesheet injection. Run `npm run test:ui` for the browser checks.

The standalone loader is outside the application interface.
