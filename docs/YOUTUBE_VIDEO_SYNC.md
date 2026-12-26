# Automatic JEE MasterClass video sync

The repository keeps a baseline catalogue in `public/videos.json`; the same generated JSON is mirrored to `mini-app/videos.json` so the standalone Android/mini-app bundle can read it without a cross-directory fetch.

## Schedule and behavior

- GitHub Actions runs daily at 08:00 IST (02:30 UTC), and can also be started manually from **Actions → Sync JEE MasterClass videos → Run workflow**.
- The workflow resolves the channel's uploads playlist with YouTube Data API v3, then reads playlist items in pages of up to 50.
- It appends only public uploads newer than the newest date already in the baseline catalogue. Existing IDs are deduplicated. It intentionally does not import the channel's older archive.
- The website refreshes `/videos.json` on load and stores the last successful copy in local storage. The mini-app refreshes its adjacent `videos.json` and persists the merged catalogue in its existing local data store. Both keep the last catalogue and bundled videos available offline.
- The job commits only when the JSON changes, then requests a Pages deployment so the website can publish the new catalogue.

## One-time setup: API key

1. In Google Cloud Console, create/select a project and enable **YouTube Data API v3**.
2. Create an API key. Restrict it to the YouTube Data API v3 if the console offers API restrictions.
3. In the GitHub repository, open **Settings → Secrets and variables → Actions → New repository secret**.
4. Name it exactly `YOUTUBE_API_KEY` and paste the key as the secret value. Never put the key in source code, the JSON catalogue, app settings, or a chat message.
5. After this PR is merged and the secret is added, run the workflow once manually to verify the first sync. The daily schedule then runs automatically.

The workflow requires repository Actions permissions for contents write and workflow dispatch. The API key is not exposed to the website or Android app. YouTube Data API quota and terms apply.
