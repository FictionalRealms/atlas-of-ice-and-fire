# Publish An Atlas of Ice and Fire

[Live atlas](https://fictionalrealms.github.io/atlas-of-ice-and-fire/) · [Project and credits](README.md#credits)

The site is already built. The `main` branch keeps the website in `dist/`. The `gh-pages` branch has the same files at its root, ready to serve. Keep the credits and license files with the map, including its noncommercial and share-alike terms.

## GitHub Pages without a terminal

1. [Fork the atlas](https://github.com/FictionalRealms/atlas-of-ice-and-fire/fork). Choose your account, **uncheck “Copy the main branch only”** to include `gh-pages`, then choose **Create fork**.
2. In **your fork**, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**.
3. Choose **gh-pages** and **/ (root)**, then click **Save**. This publishes a public website.
4. Once the deployment finishes, click **Visit site** on the Pages screen. With the default repository name, the address is `https://YOUR-USERNAME.github.io/atlas-of-ice-and-fire/`.

**Check the result.** Search for Winterfell, open **3D landmarks**, then try a film. Append `#scene/winterfell/3` to your site URL to test a direct link. WebGL 2 enables the 3D view. Browsers without it can use the overhead map and panoramas.

## Another static host

Connect your fork’s `main` branch and set the publish directory to **`dist`**. Leave the build command empty for the included version. For a manual upload, copy everything inside `dist/` so `index.html`, `atlas.js`, `geo/` and `film/` are at the site root. Preserve file names and subfolders. No server process or API keys are needed.

## Preview and publish edits

Use the **Code** button on your fork to clone it with Git. Run the commands from the repository root on `main`. To preview the included files with Python 3, run the following command.

```sh
python3 -m http.server 8264 --bind 127.0.0.1 --directory dist
```

Open [the local map](http://127.0.0.1:8264/) and press Ctrl+C in the terminal to stop the server. After editing JavaScript in `src/`, rebuild with Node.js and npm before previewing.

```sh
npm ci
npm run build
npm run check
```

Review and commit your source changes and updated `dist/` files on `main`. With `origin` pointing to your fork, run both commands to update GitHub Pages.

```sh
git push origin main
git subtree push --prefix dist origin gh-pages
```

The second command publishes only committed site files. If your fork only has `main`, run the second command to create `gh-pages` before selecting it in Settings. It requires Git with `git subtree` available.

## Troubleshooting

- **404 or a README instead of the map** — Check that Pages uses `gh-pages` and `/ (root)`. Look in **Actions** for the latest Pages deployment.
- **Blank terrain or missing films** — Check that `geo/relief.png` and `film/winterfell.mp4` load under your site URL. Copy the entire `dist/` directory’s contents if assets are missing.
- **Old map after an edit** — Check that you rebuilt and committed `dist/atlas.js` before pushing the subtree.

[GitHub’s fork instructions](https://docs.github.com/en/pull-requests/how-tos/work-with-forks/fork-a-repo) · [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
