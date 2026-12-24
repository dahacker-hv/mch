# Changelog

## Hayasaka catalogue integration foundation

- Changed the Android application ID and namespace to `com.harryputtr.hayasakaxmcm`.
- Changed the visible Android/Expo app name to **Missingcore Music** while retaining MCM's existing screens, icons, theme, local media database and playback implementation.
- Added a native React Native online-catalogue search mode to the existing Search screen; local device search remains available as a separate mode.
- Added a typed Saavn API client for the exact Hayasaka routes observed in its `src/services/dataAPI.js`: modules, search, song, album, playlist and artist.
- Added request timeouts, bounded retry for transient failures, AbortSignal cancellation, URL encoding, response shape guards and React Query caching for online search.
- Kept remote provider IDs typed and documented as distinct from local media row IDs.
- Added a GitHub Actions workflow for typecheck, lint, unit tests and release APK artifact generation.
- Added Hayasaka MIT license preservation and third-party attribution documentation.

## Known incomplete integration

- Remote Saavn results are discoverable but are not yet playable through MCM's local-only media database/player. No unsupported remote-to-local ID conversion or unauthorized download path has been introduced.
- Remote album/artist/playlist detail navigation, streaming source adaptation, persistent authorized downloads, and full offline remote catalogue support remain unimplemented.
- The Saavn API service may be configured with `EXPO_PUBLIC_SAAVN_API`; the default is `https://saavn.dev`, matching Hayasaka's `.env.example`.
