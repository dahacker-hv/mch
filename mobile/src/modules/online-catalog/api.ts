// Copyright (C) 2024 - present, MissingCore
// SPDX-License-Identifier: AGPL-3.0-only

import type { SaavnEntity, SaavnEntityKind, SaavnEnvelope, SaavnSearchResults } from "./types";

/** Saavn-compatible catalogue endpoints. The worker is a fallback for saavn.dev outages. */
const configuredBaseUrl = process.env.EXPO_PUBLIC_SAAVN_API?.replace(/\/$/, "");
export const SAAVN_API_BASE_URL = configuredBaseUrl ?? "https://saavn.dev";
const API_BASE_URLS = configuredBaseUrl
  ? [configuredBaseUrl]
  : [SAAVN_API_BASE_URL, "https://jiosaavn-api.jhimank49.workers.dev"];

const REQUEST_TIMEOUT_MS = 12_000;
const MAX_RETRIES = 1;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toEntity(value: unknown, type: SaavnEntityKind): SaavnEntity | null {
  if (!isRecord(value)) return null;
  const id = typeof value.id === "string" ? value.id : typeof value.id === "number" ? String(value.id) : "";
  const name = typeof value.name === "string" ? value.name : typeof value.title === "string" ? value.title : "";
  if (!id || !name) return null;
  return {
    id,
    name,
    type,
    subtitle:
      typeof value.subtitle === "string"
        ? value.subtitle
        : typeof value.primaryArtists === "string"
          ? value.primaryArtists
          : undefined,
    description: typeof value.description === "string" ? value.description : undefined,
    image: Array.isArray(value.image)
      ? value.image.filter(isRecord).map((image) => ({
          quality: typeof image.quality === "string" ? image.quality : undefined,
          url: typeof image.url === "string" ? image.url : undefined,
        }))
      : undefined,
    artists: isRecord(value.artists) && Array.isArray(value.artists.primary)
      ? { primary: value.artists.primary.filter(isRecord).flatMap((artist) =>
          (typeof artist.id === "string" || typeof artist.id === "number") && typeof artist.name === "string"
            ? [{ id: String(artist.id), name: artist.name }]
            : [],
        ) }
      : undefined,
    album: isRecord(value.album)
      ? {
          id: typeof value.album.id === "string" ? value.album.id : undefined,
          name: typeof value.album.name === "string" ? value.album.name : undefined,
        }
      : undefined,
    duration: typeof value.duration === "number" ? value.duration : undefined,
    url: typeof value.url === "string" ? value.url : undefined,
  };
}

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  let lastError: unknown;
  for (const baseUrl of API_BASE_URLS) {
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      const abortFromCaller = () => controller.abort();
      signal?.addEventListener("abort", abortFromCaller, { once: true });
      try {
        const response = await fetch(`${baseUrl}${path}`, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!response.ok) {
          const error = new Error(`Saavn API returned HTTP ${response.status}`);
          if (response.status < 500 && response.status !== 429) throw error;
          throw error;
        }
        return (await response.json()) as T;
      } catch (error) {
        lastError = error;
        if (signal?.aborted) throw error;
        if (
          error instanceof Error &&
          /^Saavn API returned HTTP (?!429$)(?!5\d\d$)/.test(error.message)
        ) {
          throw error;
        }
        if (attempt === MAX_RETRIES) break;
        await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
      } finally {
        clearTimeout(timeout);
        signal?.removeEventListener("abort", abortFromCaller);
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Saavn request failed");
}

export async function searchSaavn(query: string, signal?: AbortSignal): Promise<SaavnSearchResults> {
  const trimmed = query.trim();
  if (!trimmed) return { songs: [], albums: [], artists: [], playlists: [] };
  const envelope = await request<SaavnEnvelope<unknown>>(
    `/api/search?query=${encodeURIComponent(trimmed)}`,
    signal,
  );
  const data = isRecord(envelope.data) ? envelope.data : {};
  const map = (key: string, type: SaavnEntityKind) => {
    const group = data[key];
    const entries = Array.isArray(group)
      ? group
      : isRecord(group) && Array.isArray(group.results)
        ? group.results
        : [];
    return entries.flatMap((item) => {
      const entity = toEntity(item, type);
      return entity ? [entity] : [];
    });
  };
  return {
    songs: map("songs", "song"),
    albums: map("albums", "album"),
    artists: map("artists", "artist"),
    playlists: map("playlists", "playlist"),
  };
}

export async function getSaavnHome(language: string[] = [], signal?: AbortSignal) {
  const value = encodeURIComponent(language.join(","));
  return request<SaavnEnvelope<unknown>>(`/api/modules?language=${value}`, signal);
}

export async function getSaavnSong(id: string, signal?: AbortSignal) {
  return request<SaavnEnvelope<unknown>>(`/api/songs/${encodeURIComponent(id)}`, signal);
}

export async function getSaavnAlbum(id: string, signal?: AbortSignal) {
  return request<SaavnEnvelope<unknown>>(`/api/albums?id=${encodeURIComponent(id)}`, signal);
}

export async function getSaavnPlaylist(id: string, signal?: AbortSignal) {
  return request<SaavnEnvelope<unknown>>(`/api/playlists?id=${encodeURIComponent(id)}&limit=50`, signal);
}

export async function getSaavnArtist(id: string, signal?: AbortSignal) {
  return request<SaavnEnvelope<unknown>>(`/api/artists?id=${encodeURIComponent(id)}`, signal);
}
