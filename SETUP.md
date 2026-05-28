# Setup — Cat Collector

This bundle contains the project-specific files. Vite normally generates the
boilerplate; here it's pre-made so you can run immediately.

## Steps

1. Unzip this folder into:

   ```
   Documents/AI path/cat-collector
   ```

2. Open a terminal in that folder:

   ```bash
   cd "Documents/AI path/cat-collector"
   ```

3. Install dependencies (creates `node_modules/` — not included in the zip):

   ```bash
   npm install
   ```

4. Run the dev server:

   ```bash
   npm run dev
   ```

   Vite prints a local URL (usually http://localhost:5173). Open it in a browser.

5. Open the project in Claude Code:

   ```bash
   claude
   ```

## Requirements

- **Node.js 18 or newer** — check with `node --version`. If you don't have it,
  install from https://nodejs.org (LTS version).
- A terminal (Terminal on macOS, or your shell of choice).

## If `npm install` fails

The most common cause is an outdated Node version. Update Node and retry.
Delete `node_modules/` and `package-lock.json`, then run `npm install` again.

## Alternative: generate fresh from Vite

If anything here is stale, you can scaffold a clean project and copy in just
`src/App.jsx` and the `<head>` tags from `index.html`:

```bash
npm create vite@latest cat-collector -- --template react
```
