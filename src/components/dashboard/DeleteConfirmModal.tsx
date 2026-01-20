"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui";
import type { Link } from "@/types/database";

interface DeleteConfirmModalProps {
  link: Link;
  onClose: () => void;
  onSuccess: () => void;
}

export function DeleteConfirmModal({ link, onClose, onSuccess }: DeleteConfirmModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const handleDelete = async () => {
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(`/api/links/${link.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to delete link");
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete link");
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
            Delete Link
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

        <div className="space-y-4">
          <p className="text-secondary-600 dark:text-secondary-400">
            Are you sure you want to delete this link? This action cannot be undone.
          </p>

          <div className="p-4 bg-secondary-50 dark:bg-secondary-800 rounded-lg">
            <p className="font-medium text-secondary-900 dark:text-white">
              {link.title || link.short_code}
            </p>
            <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1 truncate">
              {link.original_url}
            </p>
            <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">
              {link.click_count} {link.click_count === 1 ? "click" : "clicks"}
            </p>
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
            <Button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="flex-1 bg-error-600 hover:bg-error-700 focus:ring-error-500"
            >
              {loading ? "Deleting..." : "Delete Link"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
