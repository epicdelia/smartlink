"use client";

import { useState, FormEvent, useEffect } from "react";
import { Button, Input } from "@/components/ui";
import type { Link } from "@/types/database";

interface EditLinkModalProps {
  link: Link;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditLinkModal({ link, onClose, onSuccess }: EditLinkModalProps) {
  const [originalUrl, setOriginalUrl] = useState(link.original_url);
  const [title, setTitle] = useState(link.title || "");
  const [isActive, setIsActive] = useState(link.is_active);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(`/api/links/${link.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          original_url: originalUrl,
          title: title || null,
          is_active: isActive,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update link");
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative bg-white dark:bg-secondary-900 rounded-xl shadow-xl max-w-md w-full mx-4 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-secondary-900 dark:text-white">
            Edit Link
          </h2>
          <button
            onClick={onClose}
            className="text-secondary-500 hover:text-secondary-700 dark:hover:text-secondary-300"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1">
              Short Code
            </label>
            <Input
              value={link.short_code}
              disabled
              className="bg-secondary-100 dark:bg-secondary-800 cursor-not-allowed"
            />
            <p className="mt-1 text-xs text-secondary-500 dark:text-secondary-400">
              Short codes cannot be changed
            </p>
          </div>

          <div>
            <label
              htmlFor="edit-url"
              className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1"
            >
              Destination URL
            </label>
            <Input
              id="edit-url"
              type="url"
              value={originalUrl}
              onChange={(e) => setOriginalUrl(e.target.value)}
              required
            />
          </div>

          <div>
            <label
              htmlFor="edit-title"
              className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1"
            >
              Title (optional)
            </label>
            <Input
              id="edit-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              id="edit-active"
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
            />
            <label
              htmlFor="edit-active"
              className="text-sm text-secondary-700 dark:text-secondary-300"
            >
              Link is active
            </label>
          </div>

          {error && (
            <div className="p-3 bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-lg">
              <p className="text-sm text-error-600 dark:text-error-400">{error}</p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
