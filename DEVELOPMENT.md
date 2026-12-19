# Development – Foodly Notes Frontend

This document describes how to run and work with the **Foodly Notes frontend** in a local environment.

---

## 📦 Requirements

- Node.js (LTS recommended)
- npm
- Angular CLI
- Ionic CLI (optional but recommended)
- JDK 21 for Android/Capacitor builds

---

## 🚀 Installation

Clone the repository and install dependencies:

```bash
npm install
```

---

## ▶️ Run locally

Start the development server:

```bash
npm run start
```

The application will be available at:

```
http://localhost:4200
```

---

## 🧪 Testing

Run the Vitest node/jsdom suite for local work:

```bash
npm run test
```

Run the supported CI command:

```bash
npm run test:ci
```

Run the Vitest suite that currently targets services and utilities in Node/jsdom:

```bash
npm run test:vitest
```

Run the browser-mode Vitest suite for Angular and Ionic components with Playwright + Chromium:

```bash
npm run test:vitest:browser
```

Run the combined Vitest CI flow:

```bash
npm run test:vitest:ci
```

If Playwright browsers are not installed yet, run:

```bash
npx playwright install chromium
```

Vitest is the supported test runner for the project, covering services, utilities, Angular components, and Ionic standalone components.

---

## 🌍 i18n validation

Check for missing translation keys:

```bash
npm run i18n:check
```

This script validates that all translation keys used in templates
exist in both language files.

---

## 🏗️ Build

Generate a production build:

```bash
npm run build
```

The output is generated in the `www/` directory.

---

## 🤖 Android / Capacitor

Before validating the Android container, make sure `java -version` resolves to JDK 21.

Sync the current web build into the native project:

```bash
npx cap copy android
```

Compile the Android debug build from the native project:

```bash
cd android
gradlew.bat assembleDebug
```

If the current shell resolves `gradlew.bat` incorrectly in PowerShell, run:

```bash
cmd /c gradlew.bat assembleDebug
```

### Backup

`android:allowBackup` is enabled with a selective policy (`res/xml/backup_rules.xml` for Android 11 or lower, `res/xml/data_extraction_rules.xml` for Android 12+, cloud backup and device transfer). Only the WebView IndexedDB (`app_webview/Default/IndexedDB`) is backed up: `@ionic/storage-angular` stores favorites and the shopping list there, along with theme, language and the daily recipe, which share the same database. Everything else is excluded: cookies, Local/Session Storage, WebView cache, shared preferences, databases and files. Limits: cloud backup requires the user to have Android Auto Backup enabled, and restore on a new device has not been verified on a physical device.

---

## ⚙️ GitHub Actions

- `Validate` (`ci.yml`): on PRs to `dev` and `main`, branch policy (job `branch-policy`) and lint, translation keys, tests and build (`checks`); `verify` aggregates both results and is the required check
- `build and deploy`: on pushes to `main` validates, deploys the web build to Firebase Hosting, checks that it serves that build and, if the version is not on Google Play yet, the Android bundle; then creates the tag and GitHub Release

The web deploy authenticates to Google Cloud with Workload Identity Federation (`google-github-actions/auth`, short-lived OIDC credentials; no stored token or key) and `firebase-tools` reads them through `GOOGLE_APPLICATION_CREDENTIALS`. It needs the repository variables `FIREBASE_WIF_PROVIDER` (full provider resource name) and `FIREBASE_SERVICE_ACCOUNT` (email of a service account limited to Firebase Hosting); without them the job fails before deploying. Only that job has `id-token: write`.

Releases have no automatic `main` to `dev` sync: version, lockfiles and changelog notes are merged into `dev` before cutting `release/X.Y.Z`, so `main` only gains the release merge commit. If GitHub asks to update the release branch, `git diff --stat origin/dev origin/release/X.Y.Z` must stay empty. If `git log --no-merges --oneline origin/dev..origin/main` lists content missing from `dev`, open a `fix/sync-main-<12-char-sha>` PR into `dev` by hand and merge it with a merge commit.

Each version is published to Google Play only once. To retry a failed delivery use "Re-run failed jobs". A manual run from `main` publishes to `internal` unless another track is chosen, and only creates the release if it matches the configured one. Update the notes in `scripts/release/generate-play-release-notes.mjs` before each version.

---

## ✅ Release checklist

### Web release

- confirm the target version in `package.json` and environment metadata
- run `npm run lint`
- run `npm run i18n:check`
- run `npm run test:ci`
- run `npm run build`
- verify the output in `www/`
- merge the validated release branch into `main` through a `release/X.Y.Z` PR cut from `dev`, which already contains the version and changelog notes

### Mobile release

- confirm the target version in `package.json`, `environment*`, and `android/app/build.gradle`
- make sure `java -version` resolves to JDK 21
- run `npm run build`
- run `npx cap copy android`
- from `android/`, run `cmd /c gradlew.bat assembleDebug` at minimum to validate the native container
- verify `versionName` and `versionCode` before publishing any signed artifact
- Google Play is published by its own jobs in `build and deploy`, separate from web deploy

---

## 📁 Project structure

The project follows a feature-based structure with:

- `pages/` for screens
- `shared/` for reusable components, services and utilities
- `environments/` for environment configuration
- `scripts/` for auxiliary tooling (i18n validation)

---

## 📌 Notes

- Environment-specific values are defined in `environment*.ts`
- App version and stage are resolved dynamically depending on platform
- Capacitor is used only for native-specific features
- Android validation currently assumes the web bundle was copied after the latest `npm run build`
- `npm run test:ci` is the stable CI entrypoint and runs the full Vitest stack
- `npm run test:vitest:ci` remains available as the explicit Vitest command
- Angular modernization should stay incremental: keep `signals`, `computed`, `resource`, and modern template control flow in new or touched UI work, but avoid broad rewrites of existing pages when the current imperative `subscribe()` logic is tied to Ionic lifecycle or refresher flows and already behaves predictably
- Prioritize modernization only when it removes duplicated state handling, unclear data flow, or brittle template logic; do not rewrite stable screens such as legal/info pages just for stylistic consistency
- Favorites and shopping-list state are intentionally local in this repo for now; do not add backend sync without an explicit contract and roadmap decision in `foodly-notes-api`

---
