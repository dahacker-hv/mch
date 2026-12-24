// Copyright (C) 2024 - present, MissingCore
// SPDX-License-Identifier: AGPL-3.0-only

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Text, TextInput, View } from "react-native";

import { searchSaavn } from "./api";
import type { SaavnEntity } from "./types";

export function OnlineSearch() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);

  const result = useQuery({
    queryKey: ["saavn", "search", debouncedQuery],
    queryFn: ({ signal }) => searchSaavn(debouncedQuery, signal),
    enabled: debouncedQuery.length >= 2,
    staleTime: 60_000,
    retry: 1,
  });
  const items: SaavnEntity[] = result.data
    ? [...result.data.songs, ...result.data.albums, ...result.data.artists, ...result.data.playlists]
    : [];

  return (
    <View className="flex-1 gap-3">
      <Text className="text-sm text-neutral-500">
        Search the online Saavn catalogue. Online catalogue items are separate from local files.
      </Text>
      <TextInput
        accessibilityLabel="Search online music catalogue"
        value={query}
        onChangeText={setQuery}
        placeholder="Songs, albums, artists, playlists"
        placeholderTextColor="#888888"
        autoCapitalize="none"
        returnKeyType="search"
        className="rounded-xl bg-neutral-200 px-4 py-3 text-base text-black dark:bg-neutral-800 dark:text-white"
      />
      {result.isFetching ? <ActivityIndicator /> : null}
      {result.isError ? (
        <Text className="text-sm text-red-500">Online search is unavailable. Check your connection and try again.</Text>
      ) : null}
      {debouncedQuery.length < 2 ? (
        <Text className="text-sm text-neutral-500">Enter at least two characters to search.</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => `${item.type}:${item.id}`}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={result.isLoading ? undefined : <Text className="py-4 text-sm text-neutral-500">No online results.</Text>}
          renderItem={({ item }) => (
            <View className="border-b border-neutral-200 py-3 dark:border-neutral-800">
              <Text numberOfLines={1} className="text-base font-medium text-black dark:text-white">{item.name}</Text>
              <Text numberOfLines={1} className="text-sm text-neutral-500">
                {item.type.toUpperCase()}{item.subtitle ? ` · ${item.subtitle}` : ""}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}
