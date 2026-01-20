"use client";

import { useState, useEffect, useCallback } from "react";
import { BioSettingsForm } from "@/components/dashboard/BioSettingsForm";
import { BioLinksManager } from "@/components/dashboard/BioLinksManager";
import { BioSocialLinksManager } from "@/components/dashboard/BioSocialLinksManager";
import { BioPagePreview } from "@/components/dashboard/BioPagePreview";
import type { BioPage, BioLink, BioSocialLink } from "@/types/database";

interface BioPageContentProps {
  baseUrl: string;
}

export function BioPageContent({ baseUrl }: BioPageContentProps) {
  const [bioPage, setBioPage] = useState<BioPage | null>(null);
  const [bioLinks, setBioLinks] = useState<BioLink[]>([]);
  const [socialLinks, setSocialLinks] = useState<BioSocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"settings" | "links" | "social">("settings");

  const fetchBioPage = useCallback(async () => {
    try {
      const response = await fetch("/api/bio");
      const data = await response.json();
      if (response.ok) {
        setBioPage(data.bioPage);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError("Failed to fetch bio page");
      console.error(err);
    }
  }, []);

  const fetchBioLinks = useCallback(async () => {
    try {
      const response = await fetch("/api/bio/links");
      const data = await response.json();
      if (response.ok) {
        setBioLinks(data.links);
      }
    } catch (err) {
      console.error("Failed to fetch bio links:", err);
    }
  }, []);

  const fetchSocialLinks = useCallback(async () => {
    try {
      const response = await fetch("/api/bio/social-links");
      const data = await response.json();
      if (response.ok) {
        setSocialLinks(data.socialLinks);
      }
    } catch (err) {
      console.error("Failed to fetch social links:", err);
    }
  }, []);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      await Promise.all([fetchBioPage(), fetchBioLinks(), fetchSocialLinks()]);
      setLoading(false);
    };
    fetchAll();
  }, [fetchBioPage, fetchBioLinks, fetchSocialLinks]);

  const handleBioPageUpdate = (updatedBioPage: BioPage) => {
    setBioPage(updatedBioPage);
  };

  const handleLinksUpdate = () => {
    fetchBioLinks();
  };

  const handleSocialLinksUpdate = () => {
    fetchSocialLinks();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-lg p-4">
        <p className="text-error-700 dark:text-error-400">{error}</p>
      </div>
    );
  }

  const tabs = [
    { id: "settings" as const, label: "Settings" },
    { id: "links" as const, label: "Links" },
    { id: "social" as const, label: "Social Icons" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <div className="bg-white dark:bg-secondary-900 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-800">
          <div className="border-b border-secondary-200 dark:border-secondary-800">
            <nav className="flex -mb-px">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? "border-primary-600 text-primary-600 dark:text-primary-400"
                      : "border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300 dark:text-secondary-400 dark:hover:text-secondary-300"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === "settings" && (
              <BioSettingsForm
                bioPage={bioPage}
                onUpdate={handleBioPageUpdate}
                baseUrl={baseUrl}
              />
            )}
            {activeTab === "links" && (
              <BioLinksManager
                links={bioLinks}
                onUpdate={handleLinksUpdate}
                bioPageExists={!!bioPage}
              />
            )}
            {activeTab === "social" && (
              <BioSocialLinksManager
                socialLinks={socialLinks}
                onUpdate={handleSocialLinksUpdate}
                bioPageExists={!!bioPage}
              />
            )}
          </div>
        </div>
      </div>

      <div className="lg:sticky lg:top-8 h-fit">
        <div className="bg-white dark:bg-secondary-900 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">
              Preview
            </h3>
            {bioPage?.username && bioPage.is_active && (
              <a
                href={`${baseUrl}/u/${bioPage.username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 hover:underline"
              >
                View live page
              </a>
            )}
          </div>
          <BioPagePreview
            bioPage={bioPage}
            bioLinks={bioLinks}
            socialLinks={socialLinks}
          />
        </div>
      </div>
    </div>
  );
}
