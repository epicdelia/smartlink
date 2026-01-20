"use client";

import { useState, useEffect, useCallback } from "react";
import { Button, Input } from "@/components/ui";
import type { BioPage } from "@/types/database";

interface BioSettingsFormProps {
  bioPage: BioPage | null;
  onUpdate: (bioPage: BioPage) => void;
  baseUrl: string;
}

export function BioSettingsForm({ bioPage, onUpdate, baseUrl }: BioSettingsFormProps) {
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [backgroundType, setBackgroundType] = useState<"solid" | "gradient">("solid");
  const [backgroundColor, setBackgroundColor] = useState("#3b82f6");
  const [backgroundColorEnd, setBackgroundColorEnd] = useState("#8b5cf6");
  const [isActive, setIsActive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    if (bioPage) {
      setUsername(bioPage.username || "");
      setDisplayName(bioPage.display_name || "");
      setBio(bioPage.bio || "");
      setAvatarUrl(bioPage.avatar_url || "");
      setBackgroundType(bioPage.background_type as "solid" | "gradient");
      setBackgroundColor(bioPage.background_color);
      setBackgroundColorEnd(bioPage.background_color_end || "#8b5cf6");
      setIsActive(bioPage.is_active);
    }
  }, [bioPage]);

  const checkUsername = useCallback(async (value: string) => {
    if (!value || value.length < 3) {
      setUsernameAvailable(null);
      return;
    }

    setUsernameChecking(true);
    try {
      const response = await fetch("/api/bio/check-username", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: value }),
      });
      const data = await response.json();
      if (response.ok) {
        setUsernameAvailable(data.available);
      }
    } catch (err) {
      console.error("Failed to check username:", err);
    } finally {
      setUsernameChecking(false);
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (username && username !== bioPage?.username) {
        checkUsername(username);
      } else {
        setUsernameAvailable(null);
      }
    }, 500);
    return () => clearTimeout(timeout);
  }, [username, bioPage?.username, checkUsername]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setSaving(true);

    try {
      const method = bioPage ? "PUT" : "POST";
      const response = await fetch("/api/bio", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username || undefined,
          displayName: displayName || undefined,
          bio: bio || undefined,
          avatarUrl: avatarUrl || undefined,
          backgroundType,
          backgroundColor,
          backgroundColorEnd: backgroundType === "gradient" ? backgroundColorEnd : undefined,
          isActive,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to save bio page");
        return;
      }

      onUpdate(data.bioPage);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError("Failed to save bio page");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
          Username
        </label>
        <div className="flex items-center gap-2">
          <span className="text-secondary-500 dark:text-secondary-400 text-sm">
            {baseUrl}/u/
          </span>
          <div className="flex-1 relative">
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              placeholder="yourname"
              pattern="[a-z0-9_-]{3,30}"
              className="pr-10"
            />
            {usernameChecking && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600"></div>
              </div>
            )}
            {!usernameChecking && usernameAvailable === true && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-success-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
            {!usernameChecking && usernameAvailable === false && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-error-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            )}
          </div>
        </div>
        <p className="mt-1 text-xs text-secondary-500 dark:text-secondary-400">
          3-30 characters, lowercase letters, numbers, underscores, and hyphens only
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
          Display Name
        </label>
        <Input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Your Name"
          maxLength={50}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
          Bio
        </label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Tell visitors about yourself..."
          maxLength={200}
          rows={3}
          className="w-full px-4 py-3 text-base bg-white dark:bg-secondary-900 border-2 rounded-lg transition-all duration-200 placeholder:text-secondary-400 focus:outline-none focus:ring-2 focus:ring-offset-2 border-secondary-200 dark:border-secondary-700 focus:border-primary-500 focus:ring-primary-500"
        />
        <p className="mt-1 text-xs text-secondary-500 dark:text-secondary-400">
          {bio.length}/200 characters
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
          Profile Photo URL
        </label>
        <Input
          type="url"
          value={avatarUrl}
          onChange={(e) => setAvatarUrl(e.target.value)}
          placeholder="https://example.com/photo.jpg"
        />
        {avatarUrl && (
          <div className="mt-2 flex items-center gap-3">
            <img
              src={avatarUrl}
              alt="Avatar preview"
              className="w-12 h-12 rounded-full object-cover border-2 border-secondary-200 dark:border-secondary-700"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
            <span className="text-sm text-secondary-500 dark:text-secondary-400">
              Preview
            </span>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
          Background Style
        </label>
        <div className="flex gap-4 mb-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="backgroundType"
              value="solid"
              checked={backgroundType === "solid"}
              onChange={() => setBackgroundType("solid")}
              className="text-primary-600 focus:ring-primary-500"
            />
            <span className="text-sm text-secondary-700 dark:text-secondary-300">Solid Color</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="backgroundType"
              value="gradient"
              checked={backgroundType === "gradient"}
              onChange={() => setBackgroundType("gradient")}
              className="text-primary-600 focus:ring-primary-500"
            />
            <span className="text-sm text-secondary-700 dark:text-secondary-300">Gradient</span>
          </label>
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-xs text-secondary-500 dark:text-secondary-400 mb-1">
              {backgroundType === "gradient" ? "Start Color" : "Color"}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                className="w-10 h-10 rounded cursor-pointer border-0"
              />
              <Input
                type="text"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                className="flex-1"
                maxLength={7}
              />
            </div>
          </div>

          {backgroundType === "gradient" && (
            <div className="flex-1">
              <label className="block text-xs text-secondary-500 dark:text-secondary-400 mb-1">
                End Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={backgroundColorEnd}
                  onChange={(e) => setBackgroundColorEnd(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer border-0"
                />
                <Input
                  type="text"
                  value={backgroundColorEnd}
                  onChange={(e) => setBackgroundColorEnd(e.target.value)}
                  className="flex-1"
                  maxLength={7}
                />
              </div>
            </div>
          )}
        </div>

        <div
          className="mt-3 h-8 rounded-lg"
          style={{
            background:
              backgroundType === "gradient"
                ? `linear-gradient(to bottom right, ${backgroundColor}, ${backgroundColorEnd})`
                : backgroundColor,
          }}
        />
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-secondary-200 dark:border-secondary-700">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="w-5 h-5 text-primary-600 focus:ring-primary-500 rounded"
          />
          <div>
            <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">
              Publish Bio Page
            </span>
            <p className="text-xs text-secondary-500 dark:text-secondary-400">
              Make your bio page visible to the public
            </p>
          </div>
        </label>
      </div>

      {error && (
        <div className="bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-lg p-3">
          <p className="text-sm text-error-700 dark:text-error-400">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800 rounded-lg p-3">
          <p className="text-sm text-success-700 dark:text-success-400">Bio page saved successfully!</p>
        </div>
      )}

      <Button type="submit" disabled={saving || usernameAvailable === false} className="w-full">
        {saving ? "Saving..." : bioPage ? "Save Changes" : "Create Bio Page"}
      </Button>
    </form>
  );
}
