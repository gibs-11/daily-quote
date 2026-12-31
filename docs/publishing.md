# Publishing

The app is published to GitHub Pages by the `Deploy to GitHub Pages` workflow. It runs **only when started by hand**, so pushing documentation or other changes never deploys anything.

## First publish

1. **Turn on GitHub Pages.** In the repository on GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**. Do this before the first deployment: the workflow's own token can't turn Pages on.
2. **Push `main`.** The workflow appears in the **Actions** tab only after `.github/workflows/deploy.yml` is on `main`.
3. **Run the workflow.** Open **Actions → Deploy to GitHub Pages → Run workflow**, keep the branch as `main` and start it. You can also run `gh workflow run deploy.yml --ref main`. The `build` job runs lint, the type check and the tests before it builds, so a failing check publishes nothing.
4. **Open the app.** When the run finishes, open `https://gibs-11.github.io/daily-quote/` in Safari on the iPhone.
5. **Install it.** Choose **Share → Add to Home Screen**, then open the app from its icon.

## Post-publish checks

1. **Offline:** Turn on airplane mode, open the app from the Home Screen and confirm that today's quote still loads.
2. **Updates keep data:** Mark today's quote as read. Push a trivial change, run the workflow again and wait for it to finish. Open the app, close it, then open it again. The quote is still marked as read.
3. **Midnight:** After local midnight, confirm that the app shows a new quote.

## Later deployments

Push your changes, then run the workflow again (step 3). The installed app picks up the new version on its next launch.

## Good to know

- **Safari tab data is separate from Home Screen app data.** Favorites and read quotes saved in a Safari tab don't appear in the installed app, and the reverse.
- **iOS keeps the Home Screen icon it saved at install time.** To see a new icon, delete the app from the Home Screen and add it again. Removing the app can also remove its data, so do this before you rely on the data.
- **iOS also reads the status-bar setting only at install time.** After a change to the `apple-mobile-web-app-*` tags in `index.html`, delete the app and add it again to see the effect.
- The deploy job runs only for `main`. Starting the workflow on another branch runs the checks and the build but doesn't publish.
