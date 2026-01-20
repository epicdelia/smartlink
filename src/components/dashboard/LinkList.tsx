"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui";
import { LinkCard } from "./LinkCard";
import type { Link } from "@/types/database";

interface LinkListProps {
  links: Link[];
  baseUrl: string;
  onEdit: (link: Link) => void;
  onDelete: (link: Link) => void;
}

type SortOption = "newest" | "oldest" | "most_clicks" | "least_clicks" | "alphabetical";

export function LinkList({ links, baseUrl, onEdit, onDelete }: LinkListProps) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [filterPlatform, setFilterPlatform] = useState<string>("all");

  const platforms = useMemo(() => {
    const platformSet = new Set<string>();
    links.forEach((link) => {
      if (link.platform && link.platform !== "unknown") {
        platformSet.add(link.platform);
      }
    });
    return Array.from(platformSet).sort();
  }, [links]);

  const filteredAndSortedLinks = useMemo(() => {
    let result = [...links];

    // Filter by search
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(
        (link) =>
          link.title?.toLowerCase().includes(searchLower) ||
          link.short_code.toLowerCase().includes(searchLower) ||
          link.original_url.toLowerCase().includes(searchLower)
      );
    }

    // Filter by platform
    if (filterPlatform !== "all") {
      result = result.filter((link) => link.platform === filterPlatform);
    }

    // Sort
    switch (sortBy) {
      case "newest":
        result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case "oldest":
        result.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        break;
      case "most_clicks":
        result.sort((a, b) => b.click_count - a.click_count);
        break;
      case "least_clicks":
        result.sort((a, b) => a.click_count - b.click_count);
        break;
      case "alphabetical":
        result.sort((a, b) => {
          const titleA = a.title || a.short_code;
          const titleB = b.title || b.short_code;
          return titleA.localeCompare(titleB);
        });
        break;
    }

    return result;
  }, [links, search, sortBy, filterPlatform]);

  const platformNames: Record<string, string> = {
    youtube: "YouTube",
    spotify: "Spotify",
    apple_music: "Apple Music",
    soundcloud: "SoundCloud",
    tidal: "Tidal",
    amazon_music: "Amazon Music",
    deezer: "Deezer",
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            type="text"
            placeholder="Search links..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-4 py-3 text-base bg-white dark:bg-secondary-900 border-2 border-secondary-200 dark:border-secondary-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="most_clicks">Most clicks</option>
            <option value="least_clicks">Least clicks</option>
            <option value="alphabetical">Alphabetical</option>
          </select>

          {platforms.length > 0 && (
            <select
              value={filterPlatform}
              onChange={(e) => setFilterPlatform(e.target.value)}
              className="px-4 py-3 text-base bg-white dark:bg-secondary-900 border-2 border-secondary-200 dark:border-secondary-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="all">All platforms</option>
              {platforms.map((platform) => (
                <option key={platform} value={platform}>
                  {platformNames[platform] || platform}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {filteredAndSortedLinks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-secondary-500 dark:text-secondary-400">
            {links.length === 0
              ? "No links created yet. Create your first smart link to get started."
              : "No links match your search criteria."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAndSortedLinks.map((link) => (
            <LinkCard
              key={link.id}
              link={link}
              baseUrl={baseUrl}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}

      {links.length > 0 && (
        <p className="text-sm text-secondary-500 dark:text-secondary-400 text-center">
          Showing {filteredAndSortedLinks.length} of {links.length} links
        </p>
      )}
    </div>
  );
}
