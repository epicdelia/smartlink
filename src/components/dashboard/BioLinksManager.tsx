"use client";

import { useState } from "react";
import { Button, Input } from "@/components/ui";
import type { BioLink } from "@/types/database";

interface BioLinksManagerProps {
  links: BioLink[];
  onUpdate: () => void;
  bioPageExists: boolean;
}

export function BioLinksManager({ links, onUpdate, bioPageExists }: BioLinksManagerProps) {
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [draggedId, setDraggedId] = useState<string | null>(null);

  if (!bioPageExists) {
    return (
      <div className="text-center py-8">
        <p className="text-secondary-500 dark:text-secondary-400">
          Please create your bio page settings first before adding links.
        </p>
      </div>
    );
  }

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) return;

    setError(null);
    setAdding(true);

    try {
      const response = await fetch("/api/bio/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, url: newUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to add link");
        return;
      }

      setNewTitle("");
      setNewUrl("");
      onUpdate();
    } catch (err) {
      setError("Failed to add link");
      console.error(err);
    } finally {
      setAdding(false);
    }
  };

  const handleUpdateLink = async (id: string) => {
    if (!editTitle.trim() || !editUrl.trim()) return;

    try {
      const response = await fetch(`/api/bio/links/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle, url: editUrl }),
      });

      if (response.ok) {
        setEditingId(null);
        onUpdate();
      }
    } catch (err) {
      console.error("Failed to update link:", err);
    }
  };

  const handleToggleActive = async (link: BioLink) => {
    try {
      await fetch(`/api/bio/links/${link.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !link.is_active }),
      });
      onUpdate();
    } catch (err) {
      console.error("Failed to toggle link:", err);
    }
  };

  const handleDeleteLink = async (id: string) => {
    if (!confirm("Are you sure you want to delete this link?")) return;

    try {
      await fetch(`/api/bio/links/${id}`, { method: "DELETE" });
      onUpdate();
    } catch (err) {
      console.error("Failed to delete link:", err);
    }
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = async (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId) return;

    const draggedIndex = links.findIndex((l) => l.id === draggedId);
    const targetIndex = links.findIndex((l) => l.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    // Reorder locally
    const newOrder = [...links];
    const [draggedItem] = newOrder.splice(draggedIndex, 1);
    newOrder.splice(targetIndex, 0, draggedItem);

    // Send new order to API
    try {
      await fetch("/api/bio/links", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ linkIds: newOrder.map((l) => l.id) }),
      });
      onUpdate();
    } catch (err) {
      console.error("Failed to reorder links:", err);
    }

    setDraggedId(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAddLink} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
            Add New Link
          </label>
          <Input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Link title"
            maxLength={100}
          />
        </div>
        <Input
          type="url"
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          placeholder="https://example.com"
        />
        {error && (
          <p className="text-sm text-error-600 dark:text-error-400">{error}</p>
        )}
        <Button
          type="submit"
          disabled={adding || !newTitle.trim() || !newUrl.trim()}
          className="w-full"
        >
          {adding ? "Adding..." : "Add Link"}
        </Button>
      </form>

      {links.length > 0 && (
        <div className="border-t border-secondary-200 dark:border-secondary-700 pt-6">
          <h4 className="text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-4">
            Your Links ({links.length})
          </h4>
          <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-4">
            Drag to reorder links
          </p>
          <div className="space-y-3">
            {links.map((link) => (
              <div
                key={link.id}
                draggable
                onDragStart={(e) => handleDragStart(e, link.id)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, link.id)}
                onDragEnd={handleDragEnd}
                className={`bg-secondary-50 dark:bg-secondary-800 rounded-lg p-4 border border-secondary-200 dark:border-secondary-700 transition-all cursor-move ${
                  draggedId === link.id ? "opacity-50" : ""
                } ${!link.is_active ? "opacity-60" : ""}`}
              >
                {editingId === link.id ? (
                  <div className="space-y-3">
                    <Input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Link title"
                    />
                    <Input
                      type="url"
                      value={editUrl}
                      onChange={(e) => setEditUrl(e.target.value)}
                      placeholder="URL"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleUpdateLink(link.id)}
                      >
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0 cursor-grab text-secondary-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-secondary-900 dark:text-white truncate">
                        {link.title}
                      </p>
                      <p className="text-sm text-secondary-500 dark:text-secondary-400 truncate">
                        {link.url}
                      </p>
                      <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-1">
                        {link.click_count} {link.click_count === 1 ? "click" : "clicks"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleToggleActive(link)}
                        className={`p-2 rounded-lg transition-colors ${
                          link.is_active
                            ? "text-success-600 hover:bg-success-50 dark:hover:bg-success-900/20"
                            : "text-secondary-400 hover:bg-secondary-200 dark:hover:bg-secondary-700"
                        }`}
                        title={link.is_active ? "Disable link" : "Enable link"}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          {link.is_active ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          )}
                        </svg>
                      </button>
                      <button
                        onClick={() => {
                          setEditingId(link.id);
                          setEditTitle(link.title);
                          setEditUrl(link.url);
                        }}
                        className="p-2 rounded-lg text-secondary-500 hover:text-secondary-700 hover:bg-secondary-200 dark:hover:bg-secondary-700 transition-colors"
                        title="Edit link"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteLink(link.id)}
                        className="p-2 rounded-lg text-error-500 hover:text-error-700 hover:bg-error-50 dark:hover:bg-error-900/20 transition-colors"
                        title="Delete link"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {links.length === 0 && (
        <div className="text-center py-8 text-secondary-500 dark:text-secondary-400">
          <p>No links yet. Add your first link above!</p>
        </div>
      )}
    </div>
  );
}
