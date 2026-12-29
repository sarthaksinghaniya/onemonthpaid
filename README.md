# Since 26 November — Somewhere Along the Way

A vintage-aesthetic static keepsake website chronicling our story from **26 November** onward.

## Local Preview

```bash
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Deployment

This project is zero-build static HTML/CSS/JS and is preconfigured for:

- **GitHub Pages**: Includes `.nojekyll` and `.github/workflows/deploy.yml`. Enable **Settings → Pages → Source: GitHub Actions** and push to `main`.
- **Vercel**: Includes `vercel.json` — import the repository in Vercel and deploy with default settings.
- **Netlify**: Includes `netlify.toml` — connect the repository or drag-and-drop the folder in Netlify.
