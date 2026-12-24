// Copyright (C) 2024 - present, MissingCore
// SPDX-License-Identifier: AGPL-3.0-only

/** IDs from the Saavn catalogue are provider IDs, never local media row IDs. */
export type SaavnEntityKind = "song" | "album" | "artist" | "playlist";

export interface SaavnImage {
  quality?: string;
  url?: string;
}

export interface SaavnArtist {
  id: string;
  name: string;
  image?: SaavnImage[];
}

export interface SaavnEntity {
  id: string;
  name: string;
  type: SaavnEntityKind;
  subtitle?: string;
  description?: string;
  image?: SaavnImage[];
  artists?: { primary?: SaavnArtist[] };
  album?: { id?: string; name?: string };
  duration?: number;
  url?: string;
}

export interface SaavnSearchResults {
  songs: SaavnEntity[];
  albums: SaavnEntity[];
  artists: SaavnEntity[];
  playlists: SaavnEntity[];
}

export interface SaavnEnvelope<T> {
  success?: boolean;
  data?: T;
  message?: string;
}
