# App Showcase Website

A plain HTML, CSS, and JavaScript website for showcasing and sharing downloads for your published apps. Hosted free on GitHub Pages with no build step required.

## Files

- `index.html` — Home page with intro, search box, responsive app grid, and About & Contact section
- `app.html` — Dynamic app detail page (`app.html?id=<app-id>`) with screenshots, features, version, file size, and last update date
- `privacy.html` — Privacy Policy page with placeholders to fill in
- `apps.json` — Single file containing your brand details, contact email, and all app entries
- `css/styles.css` — Responsive styles with light and dark mode
- `js/` — Client-side theme toggle, home catalog/search, and detail page loader
- `assets/` — Placeholder SVG icon and screenshot images (replace with your own images)
- `downloads/` — Optional folder for small local files (for larger APKs, use GitHub Releases URLs)
- `.nojekyll` — Tells GitHub Pages to serve the files directly without Jekyll processing

## Adding or Updating Apps

Edit `apps.json`:

1. Update `"site"` with your brand name, tagline, short bio, and contact email.
2. Add or edit objects inside `"apps"`:
   - `id`: unique URL-safe identifier (e.g. `"my-app"`)
   - `name`, `platform`, `shortDescription`, `description`
   - `icon`: path or URL to your app icon
   - `downloadUrl`: direct link (e.g. a GitHub Releases URL or `"downloads/my-app.apk"`)
   - `downloadLabel`: shown while `downloadUrl` is empty or still a placeholder
   - `version`, `fileSize`, `lastUpdated`
   - `features`: array of feature strings
   - `screenshots`: array of `{ "src": "...", "alt": "..." }`

## Testing Locally

Because browsers block `fetch("apps.json")` on `file://` URLs, serve the folder over HTTP:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Publishing on GitHub Pages

1. Create a new public repository on GitHub (for example, `my-apps` or `<your-username>.github.io`).
2. Upload/push all files in this folder to the `main` branch.
3. Open the repository **Settings** → **Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, pick **main** and **/ (root)**, then click **Save**.
5. After a minute or two, your site will be live at `https://<your-username>.github.io/<repo-name>/` (or `https://<your-username>.github.io/` if named `<your-username>.github.io`).
