# Deployment guide

## One-time setup
1. Create a **public** repository named `form-validator` on github.com (leave "Add a README" unticked).
2. In GitHub Desktop: File > Clone repository > pick `form-validator` > Clone.
3. In File Explorer open the folder, click View > Show > Hidden items (so the `.github` folder is visible).
4. Extract the ZIP into the folder. You should see `site`, `docs`, `.github` and `README.md`.
5. In GitHub Desktop type this summary, then click **Commit to main**, then **Push origin**:
   ```
   Add Form Validator
   ```
6. On github.com open the repo > Settings > Pages > Source > choose **GitHub Actions**.
7. Open the **Actions** tab. A green tick means it is live at `https://babatundeawo.github.io/form-validator/`. If it shows a red cross, click the run and read the red line.
8. If the Actions run did not start, open Actions > Deploy to GitHub Pages > Run workflow.

## Test on a phone
- Android Chrome: open the link, tap **Install app**.
- iPhone Safari: Share > Add to Home Screen.
- Turn on airplane mode and reopen it to test offline.

## Update later
Edit a file in `site/`, then in GitHub Desktop commit and push. To force phones to refresh, change `fv-v1` to `fv-v2` in `site/sw.js`.

## Roll back
github.com > Pull requests or Commits > open the bad commit > Revert.
