# Integration report

## Source inspection

- Base: `Music-dev` (React Native + Expo Android app, pnpm workspace, Drizzle/SQLite local media model, native audio-browser playback).
- Feature source: `hayasaka-main` (Next.js web application using Redux, Axios/fetch, and a configurable Saavn API base URL).
- Hayasaka's relevant API implementation is `src/services/dataAPI.js`. Its public catalogue routes were copied by contract, not by copying its web UI or embedding it in a WebView.

## Architecture decisions

- Preserved MCM's existing native player, queue, local media database, navigation, themes and local library.
- Added `mobile/src/modules/online-catalog` as an isolated API boundary with provider-specific IDs.
- Added an Online mode to MCM's existing Search screen; On device remains the default.
- Used React Query for request lifecycle and cache behavior already present in MCM.
- No new runtime dependency was added.

## Saavn API

The client uses the same paths found in Hayasaka:

- `GET /api/modules?language=...`
- `GET /api/search?query=...`
- `GET /api/songs/{id}`
- `GET /api/albums?id=...`
- `GET /api/playlists?id=...&limit=50`
- `GET /api/artists?id=...`

Base URL: `EXPO_PUBLIC_SAAVN_API`, defaulting to `https://saavn.dev` as in Hayasaka's `.env.example`. Requests have a 12-second timeout, up to two retries, URL encoding, cancellation, and basic runtime response validation.

## Playback and offline

The existing MCM playback engine is retained. The current local media/player model requires a local track row and content URI; Hayasaka's remote provider objects are not equivalent to those rows. Therefore this change deliberately does not pass a Saavn ID as a local track ID, fabricate local URIs, or assume public stream URLs authorize downloads. Online search results currently provide discovery metadata only.

Remote streaming integration requires a supported remote media-source contract in MCM's native playback module and device-level playback/notification regression testing. Authorized offline imports require a separately verified rights and API capability. These are outstanding, not claimed as complete.

## Database

No database schema or migration changes were needed for the online-search foundation. Remote catalogue results are transient React Query data and are not inserted into local media tables.

## Compatibility

- Android application ID and namespace: `com.harryputtr.hayasakaxmcm`.
- Visible app name: Missingcore Music.
- Existing local media IDs and schema remain unchanged.
- Tablet-specific UI/device testing was not possible in this environment.
