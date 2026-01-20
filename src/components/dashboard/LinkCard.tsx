"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import { QRCodeModal } from "./QRCodeModal";
import type { Link } from "@/types/database";

interface LinkCardProps {
  link: Link;
  baseUrl: string;
  onEdit: (link: Link) => void;
  onDelete: (link: Link) => void;
}

export function LinkCard({ link, baseUrl, onEdit, onDelete }: LinkCardProps) {
  const [copied, setCopied] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);

  const shortUrl = `${baseUrl}/${link.short_code}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getPlatformBadge = (platform: string | null) => {
    if (!platform || platform === "unknown") return null;

    const platformColors: Record<string, string> = {
      youtube: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
      spotify: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
      apple_music: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
      soundcloud: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
      tidal: "bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400",
      amazon_music: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400",
      deezer: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
      instagram: "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/30 dark:text-fuchsia-400",
      tiktok: "bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400",
      twitter: "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400",
      linkedin: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
      facebook: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
      telegram: "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400",
      discord: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
      whatsapp: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
      amazon: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
      netflix: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
      twitch: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
      pinterest: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
      snapchat: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
      reddit: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
      medium: "bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400",
      substack: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
      github: "bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400",
    };

    const platformNames: Record<string, string> = {
      youtube: "YouTube",
      spotify: "Spotify",
      apple_music: "Apple Music",
      soundcloud: "SoundCloud",
      tidal: "Tidal",
      amazon_music: "Amazon Music",
      deezer: "Deezer",
      instagram: "Instagram",
      tiktok: "TikTok",
      twitter: "Twitter/X",
      linkedin: "LinkedIn",
      facebook: "Facebook",
      telegram: "Telegram",
      discord: "Discord",
      whatsapp: "WhatsApp",
      amazon: "Amazon",
      netflix: "Netflix",
      twitch: "Twitch",
      pinterest: "Pinterest",
      snapchat: "Snapchat",
      reddit: "Reddit",
      medium: "Medium",
      substack: "Substack",
      github: "GitHub",
    };

    return (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${platformColors[platform] || "bg-secondary-100 text-secondary-700 dark:bg-secondary-800 dark:text-secondary-400"}`}
      >
        {platformNames[platform] || platform}
      </span>
    );
  };

  return (
    <div className="bg-white dark:bg-secondary-900 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-800 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-semibold text-secondary-900 dark:text-white truncate">
              {link.title || link.short_code}
            </h3>
            {getPlatformBadge(link.platform)}
            {!link.is_active && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-secondary-100 text-secondary-600 dark:bg-secondary-800 dark:text-secondary-400">
                Inactive
              </span>
            )}
          </div>

          <a
            href={shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-600 dark:text-primary-400 hover:underline text-sm font-medium"
          >
            {shortUrl}
          </a>

          <p className="text-secondary-500 dark:text-secondary-400 text-sm mt-1 truncate">
            {link.original_url}
          </p>

          <div className="flex items-center gap-4 mt-3 text-sm text-secondary-500 dark:text-secondary-400">
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              {link.click_count} {link.click_count === 1 ? "click" : "clicks"}
            </span>
            <span>Created {formatDate(link.created_at)}</span>
            {link.expires_at && (
              <span className="text-warning-600 dark:text-warning-400">
                Expires {formatDate(link.expires_at)}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowQRModal(true)}
            title="QR Code"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h2M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleCopy}
            className="min-w-[80px]"
          >
            {copied ? "Copied!" : "Copy"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(link)}
          >
            Edit
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onDelete(link)}
            className="text-error-600 hover:text-error-700 hover:bg-error-50 dark:text-error-400 dark:hover:bg-error-900/20"
          >
            Delete
          </Button>
        </div>
      </div>

      {showQRModal && (
        <QRCodeModal
          url={shortUrl}
          title={link.title || link.short_code}
          onClose={() => setShowQRModal(false)}
        />
      )}
    </div>
  );
}
