// Copyright (C) 2024 - present, MissingCore
// SPDX-License-Identifier: AGPL-3.0-only

import { useNavigation } from "@react-navigation/native";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { PlaybackControls } from "~/stores/Playback/actions";

import { AccentText } from "~/components/Typography/AccentText";
import { ReservedPlaylists } from "~/modules/media/constants";
import { OnlineSearch } from "~/modules/online-catalog/OnlineSearch";
import * as DBSearch from "~/_next/features/media/modules/search";
import type { SearchCallback } from "~/_next/features/media/modules/search/types";

/** List of media we want to appear in the search. */
const searchScope = ["album", "artist", "folder", "playlist", "track"] as const;

export default function Search() {
  const { t } = useTranslation();
  const navigation = useNavigation("Search");
  const [filterHeight, setFilterHeight] = useState(48);
  const [searchMode, setSearchMode] = useState<"local" | "online">("local");

  /* Actions that we want to run when we click on a search item. */
  const searchCallbacks: SearchCallback = useMemo(
    () => ({
      /* Visit the media's page. */
      album: ({ id }) => navigation.navigate("Album", { id }),
      artist: ({ name }) => navigation.navigate("Artist", { id: name }),
      playlist: ({ name }) => navigation.navigate("Playlist", { id: name }),
      /* Play the specified track. */
      track: ({ id }) =>
        PlaybackControls.playFromList({
          trackId: id,
          source: { type: "playlist", id: ReservedPlaylists.tracks },
        }),
      /* Navigate to the folder route so back returns to the parent screen. */
      folder: ({ path }) =>
        navigation.popTo("HomeScreens", {
          screen: "Folders",
          params: { path },
        }),
    }),
    [navigation],
  );

  return (
    <View className="shrink grow px-4 pt-2">
      <AccentText className="mb-4">{t("feat.search.title")}</AccentText>
      <View className="mb-4 flex-row gap-2">
        {(["local", "online"] as const).map((mode) => (
          <Pressable
            key={mode}
            accessibilityRole="button"
            accessibilityState={{ selected: searchMode === mode }}
            onPress={() => setSearchMode(mode)}
            className={`rounded-full px-4 py-2 ${
              searchMode === mode
                ? "bg-black dark:bg-white"
                : "bg-neutral-200 dark:bg-neutral-800"
            }`}
          >
            <Text
              className={
                searchMode === mode
                  ? "text-white dark:text-black"
                  : "text-black dark:text-white"
              }
            >
              {mode === "local" ? "On device" : "Online"}
            </Text>
          </Pressable>
        ))}
      </View>
      {searchMode === "online" ? (
        <OnlineSearch />
      ) : (
        <DBSearch.Provider>
          <DBSearch.Input scopes={searchScope} />
          <View className="relative shrink grow">
            <View
              onLayout={(e) => setFilterHeight(e.nativeEvent.layout.height)}
              className="absolute inset-x-0 top-0 z-100 -mx-4 min-h-12"
            >
              <DBSearch.SearchFilters className="px-4" />
            </View>
            <DBSearch.ResultsList
              scopes={searchScope}
              resultActions={searchCallbacks}
              showTrackActions
              contentContainerClassName="pb-safe-offset-4"
              contentContainerStyle={{ paddingTop: filterHeight }}
            />
          </View>
        </DBSearch.Provider>
      )}
    </View>
  );
}
