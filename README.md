# LOST TALENT

A bilingual Arabic/English career discovery and job matching website.

## Deploy to GitHub Pages

The public site is served from the repository's `main` branch root. GitHub Pages is already enabled for this repository, so a push to `main` publishes the static files; no backend or deployment workflow is required.

The page can be published before Firebase is configured: it will clearly show that accounts and shared data are waiting for setup. Do not describe those features as live until the Firebase setup below is complete.

## Configure the shared platform

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/).
2. In **Authentication → Sign-in method**, enable **Email/Password**.
3. Create a **Cloud Firestore** database.
4. Register a Firebase **Web app** and copy its web configuration into `firebase-config.js`, replacing `null`:

   ```js
   window.LOST_TALENT_FIREBASE_CONFIG = {
     apiKey: "YOUR_WEB_API_KEY",
     authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
     projectId: "YOUR_PROJECT_ID",
     appId: "YOUR_WEB_APP_ID"
   };
   ```

   Firebase web configuration is public by design. Restrict the API key to the required Firebase APIs and your website domains. Never add a service-account JSON file, private key, or user password to this repository.
5. In **Authentication → Settings → Authorized domains**, add `ganatagelden-boop.github.io`.
6. Publish the Firestore security rules from the repository. With the Firebase CLI installed and authenticated:

   ```sh
   firebase deploy --only firestore:rules --project YOUR_PROJECT_ID
   ```

7. Commit and push the updated `firebase-config.js` to the public `main` branch. Reload the Pages site; it should no longer show the Firebase setup notice.

## Roles and privacy

- Anyone can read published job listings. Only authenticated company accounts can create or manage their own jobs.
- Job seekers choose whether their profile is visible to companies. Company accounts can read only visible seeker profiles.
- Applications are readable by the applicant, the company that owns the job, and an administrator. A company can update only an application's stage.
- Skill ratings, CV-derived text, discovery answers, and other personal workspace state are stored in the signed-in user's private Firestore state document, not browser local storage.
- The site does not provide an administrator sign-up option. To bootstrap the first administrator, create an account through the site, then use Firebase Console to change that account's `profiles/{uid}` document `role` to `2`. The role cannot be changed by a website user under these rules. Do not share admin credentials.

## Current limitation

This repository contains a safe, empty Firebase configuration because no Firebase project has been provided yet. GitHub Pages can host the site, but authentication and shared records remain disabled until a project is created and configured.
