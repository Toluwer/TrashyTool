# Native workspace interface

The interface uses native HTML controls and one application stylesheet. It contains no external UI framework. The app shell, assistant, document library and editors, chat, and school information workspace share typography, controls, and responsive behavior.

Run `npm run build` to regenerate WebTool.html. Run `node scripts/verify.cjs native-ui` for the browser checks.

This rebuild branch does not expose the legacy network-checking or streaming workspaces. Their existing sources remain unchanged.
