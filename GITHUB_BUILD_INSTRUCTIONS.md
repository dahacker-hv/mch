# GitHub upload and build instructions

## Upload the source

1. Create or open the repository `dahacker-hv/mcm` (Missingcore Music).
2. Extract this ZIP so the repository root directly contains `LICENSE`, `mobile/`, `.github/`, `CHANGELOG.md`, and the integration reports. Do not upload the enclosing ZIP directory as an extra nested folder.
3. Commit and push the complete extracted contents to the `main` branch. Keep `mobile/pnpm-lock.yaml`, `mobile/android/gradlew`, and `mobile/android/gradle/wrapper/` in the repository.
4. Ensure `mobile/android/gradlew` retains executable mode (`chmod +x mobile/android/gradlew`).

## Run GitHub Actions

1. Open the repository's **Actions** tab.
2. Select **Android APK**.
3. Choose **Run workflow** and select `main` (or push a commit to `main`, `master`, or `dev`).
4. The workflow installs dependencies using the committed pnpm lockfile, runs typecheck/lint/Jest, then executes `:app:assembleRelease` with the checked-in Gradle wrapper.
5. If any step fails, open the failed job and inspect its step logs; the APK artifact is uploaded only after successful validation and build.

## Download the APK

1. Open the successful Android APK workflow run.
2. Find **Artifacts** at the bottom of the run summary.
3. Download `missingcore-music-apks-<run number>` and extract it to obtain the installable release APK(s).

## Configuration

- Application ID: `com.harryputtr.hayasakaxmcm`.
- Visible app name: `Missingcore Music`.
- Optional Saavn API override: set `EXPO_PUBLIC_SAAVN_API` in the GitHub Actions environment if using a different compatible service. No API secret is required by the current public API client.
- Release signing currently falls back to the project's checked-in debug signing configuration unless release signing properties are supplied; configure a private signing key before publishing a production release.
