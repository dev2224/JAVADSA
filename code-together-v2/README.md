# Code Together · v2

## Update the existing Vercel deployment
1. Export a backup from the existing site if it contains data.
2. In Firebase Console → Firestore Database → Rules, publish the complete `firestore.rules` from this folder. This keeps the two original authorized UIDs and adds permission for the new `activity` map. Do not switch to test mode.
3. Copy the entire contents of this folder (not just index.html) to the root of the GitHub repository currently deployed on Vercel. Keep the icons folder intact. Commit/push or use the GitHub upload flow. Do not add a service account or any password to the repository.
4. Check Authentication → Settings → Authorized domains contains `java-dsa-beta.vercel.app`.
5. Wait for Vercel deployment to report Ready, open the production URL, and test both accounts in separate browser profiles. Mark a student task and check that the mentor sees its green square; uncheck and verify removal. Check a daily ritual, test a journal entry and mentor feedback, and check the month selector. Verify a third account cannot read either document (Firestore Rules Playground or emulator).

## Install as a home-screen app
- Android Chrome: menu → Install app / Add to home screen (or in-app Install button if available).
- iPhone/iPad Safari: Share → Add to Home Screen → Add. If an old shortcut uses the old icon, remove the shortcut and add it again.
- Desktop Chrome/Edge: browser install option if available. Recent macOS Safari: File → Add to Dock if supported.

## Activity logic
Each checked roadmap task, solved LeetCode item, or daily ritual counts as one completion. New entries use the actual completion date in Asia/Kolkata; unchecking removes them. Older checked items lacking timestamps are attributed to their original December roadmap date. Streaks count days with at least one completion; yesterday's streak is kept until the current day is over. Daily rituals reset by date and continue beyond the December roadmap. The year selector provides twelve independent month grids. The roadmap and journal remain the original December 2026 plan. The timer is local and does not send background notifications.

## Data and security
The existing Firebase project, document paths, UIDs, progress/journal and guidance schemas are preserved. No credentials are included other than the Firebase client configuration and user IDs, which are identifiers, not passwords. The new progress field `activity` stores the dates. Student writes progress; mentor writes guidance. Both read shared progress. The static service worker does not cache Firebase data. Internet is required for cloud sign-in and sync. No real user credentials were available to test production authentication or the rules. UI tests used sample data in Chromium, not an actual iPhone or Android device.
