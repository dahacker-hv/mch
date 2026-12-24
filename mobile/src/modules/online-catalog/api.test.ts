// Copyright (C) 2024 - present, MissingCore
// SPDX-License-Identifier: AGPL-3.0-only

import { searchSaavn } from "./api";

describe("Saavn catalogue client", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it("encodes the query and normalizes nested result groups", async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          songs: { results: [{ id: "remote-song-1", title: "Song", type: "song" }] },
          albums: [{ id: "remote-album-1", name: "Album" }],
          artists: [],
          playlists: [],
        },
      }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const result = await searchSaavn("A B & C");

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/search?query=A%20B%20%26%20C"),
      expect.objectContaining({ headers: { Accept: "application/json" } }),
    );
    expect(result.songs).toEqual([
      expect.objectContaining({ id: "remote-song-1", name: "Song", type: "song" }),
    ]);
    expect(result.albums[0]?.id).toBe("remote-album-1");
  });

  it("returns empty groups for an empty query without making a request", async () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;

    await expect(searchSaavn("   ")).resolves.toEqual({
      songs: [], albums: [], artists: [], playlists: [],
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
