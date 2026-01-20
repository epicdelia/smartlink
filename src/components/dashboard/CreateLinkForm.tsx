"use client";

import { useState, FormEvent } from "react";
import { Button, Input } from "@/components/ui";

interface CreateLinkFormProps {
  onSuccess: () => void;
}

export function CreateLinkForm({ onSuccess }: CreateLinkFormProps) {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          title: title || undefined,
          customCode: customCode || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create link");
      }

      setUrl("");
      setTitle("");
      setCustomCode("");
      setShowAdvanced(false);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="url"
          className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1"
        >
          Destination URL
        </label>
        <Input
          id="url"
          type="url"
          placeholder="https://open.spotify.com/track/..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
        />
      </div>

      <div>
        <label
          htmlFor="title"
          className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1"
        >
          Title (optional)
        </label>
        <Input
          id="title"
          type="text"
          placeholder="My awesome track"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <button
        type="button"
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
      >
        {showAdvanced ? "Hide advanced options" : "Show advanced options"}
      </button>

      {showAdvanced && (
        <div>
          <label
            htmlFor="customCode"
            className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1"
          >
            Custom short code (optional)
          </label>
          <Input
            id="customCode"
            type="text"
            placeholder="my-link"
            value={customCode}
            onChange={(e) => setCustomCode(e.target.value)}
            pattern="[a-zA-Z0-9]+"
            minLength={3}
            maxLength={32}
          />
          <p className="mt-1 text-xs text-secondary-500 dark:text-secondary-400">
            3-32 alphanumeric characters
          </p>
        </div>
      )}

      {error && (
        <div className="p-3 bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-lg">
          <p className="text-sm text-error-600 dark:text-error-400">{error}</p>
        </div>
      )}

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Creating..." : "Create Link"}
      </Button>
    </form>
  );
}
