# Since 26 November — Somewhere Along the Way

A vintage-aesthetic keepsake website chronicling our story from **26 November** onward.

## Development & Build

```bash
npm install
npm run dev      # Start local Vite dev server
npm run build    # Build production bundle into dist/
npm run preview  # Preview the production build locally
```

## Deployment

Preconfigured with a Vite production build (`dist/`) for:

- **GitHub Pages**: Includes `.github/workflows/deploy.yml` (runs `npm ci && npm run build` and deploys `dist/`). Enable **Settings → Pages → Source: GitHub Actions** and push to `main`.
- **Vercel**: Includes `vercel.json` (`npm run build` → `dist`).
- **Netlify**: Includes `netlify.toml` (`npm run build` → `dist`).
