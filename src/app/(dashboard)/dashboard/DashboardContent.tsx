"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui";
import {
  LinkList,
  CreateLinkForm,
  EditLinkModal,
  DeleteConfirmModal,
} from "@/components/dashboard";
import type { Link } from "@/types/database";

interface DashboardContentProps {
  baseUrl: string;
}

interface LinksData {
  links: Link[];
  totalClicks: number;
  activeCount: number;
}

export function DashboardContent({ baseUrl }: DashboardContentProps) {
  const [data, setData] = useState<LinksData>({
    links: [],
    totalClicks: 0,
    activeCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingLink, setEditingLink] = useState<Link | null>(null);
  const [deletingLink, setDeletingLink] = useState<Link | null>(null);

  const fetchLinks = useCallback(async () => {
    try {
      const response = await fetch("/api/links");
      if (!response.ok) {
        throw new Error("Failed to fetch links");
      }
      const result = await response.json();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch links");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  const handleCreateSuccess = () => {
    setShowCreateForm(false);
    fetchLinks();
  };

  const handleEditSuccess = () => {
    setEditingLink(null);
    fetchLinks();
  };

  const handleDeleteSuccess = () => {
    setDeletingLink(null);
    fetchLinks();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-xl">
        <p className="text-error-600 dark:text-error-400">{error}</p>
        <Button
          variant="secondary"
          size="sm"
          onClick={fetchLinks}
          className="mt-4"
        >
          Try again
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <DashboardCard
          title="Total Links"
          value={data.links.length.toString()}
          description="Links created"
        />
        <DashboardCard
          title="Total Clicks"
          value={data.totalClicks.toString()}
          description="All time clicks"
        />
        <DashboardCard
          title="Active Links"
          value={data.activeCount.toString()}
          description="Currently active"
        />
      </div>

      <div className="mt-8 space-y-6">
        <div className="bg-white dark:bg-secondary-900 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-secondary-900 dark:text-white">
              Create New Link
            </h2>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowCreateForm(!showCreateForm)}
            >
              {showCreateForm ? "Cancel" : "New Link"}
            </Button>
          </div>

          {showCreateForm && (
            <CreateLinkForm onSuccess={handleCreateSuccess} />
          )}
        </div>

        <div className="bg-white dark:bg-secondary-900 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-800 p-6">
          <h2 className="text-xl font-semibold text-secondary-900 dark:text-white mb-4">
            Your Links
          </h2>
          <LinkList
            links={data.links}
            baseUrl={baseUrl}
            onEdit={setEditingLink}
            onDelete={setDeletingLink}
          />
        </div>
      </div>

      {editingLink && (
        <EditLinkModal
          link={editingLink}
          onClose={() => setEditingLink(null)}
          onSuccess={handleEditSuccess}
        />
      )}

      {deletingLink && (
        <DeleteConfirmModal
          link={deletingLink}
          onClose={() => setDeletingLink(null)}
          onSuccess={handleDeleteSuccess}
        />
      )}
    </>
  );
}

function DashboardCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="bg-white dark:bg-secondary-900 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-800 p-6">
      <h3 className="text-sm font-medium text-secondary-500 dark:text-secondary-400">
        {title}
      </h3>
      <p className="mt-2 text-3xl font-bold text-secondary-900 dark:text-white">
        {value}
      </p>
      <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">
        {description}
      </p>
    </div>
  );
}
