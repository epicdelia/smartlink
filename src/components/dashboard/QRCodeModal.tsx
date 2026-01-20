"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import QRCode from "qrcode";
import { Button } from "@/components/ui";

interface QRCodeModalProps {
  url: string;
  title: string;
  onClose: () => void;
}

const COLOR_PRESETS = [
  { name: "Black", value: "#000000" },
  { name: "Primary", value: "#0284c7" },
  { name: "Navy", value: "#1e3a5f" },
  { name: "Purple", value: "#7c3aed" },
  { name: "Green", value: "#059669" },
  { name: "Red", value: "#dc2626" },
];

const BG_PRESETS = [
  { name: "White", value: "#ffffff" },
  { name: "Light Gray", value: "#f3f4f6" },
  { name: "Cream", value: "#fef3c7" },
  { name: "Light Blue", value: "#e0f2fe" },
  { name: "Light Green", value: "#dcfce7" },
  { name: "Light Pink", value: "#fce7f3" },
];

export function QRCodeModal({ url, title, onClose }: QRCodeModalProps) {
  const [foregroundColor, setForegroundColor] = useState("#000000");
  const [backgroundColor, setBackgroundColor] = useState("#ffffff");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generateQRCode = useCallback(async () => {
    setIsGenerating(true);
    try {
      const dataUrl = await QRCode.toDataURL(url, {
        width: 300,
        margin: 2,
        color: {
          dark: foregroundColor,
          light: backgroundColor,
        },
        errorCorrectionLevel: "M",
      });
      setQrDataUrl(dataUrl);
    } catch (err) {
      console.error("Failed to generate QR code:", err);
    } finally {
      setIsGenerating(false);
    }
  }, [url, foregroundColor, backgroundColor]);

  useEffect(() => {
    generateQRCode();
  }, [generateQRCode]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const handleDownload = async () => {
    if (!qrDataUrl) return;

    const link = document.createElement("a");
    link.download = `qr-${title.replace(/[^a-zA-Z0-9]/g, "-")}.png`;
    link.href = qrDataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-secondary-900 rounded-xl shadow-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-secondary-900 dark:text-white">
            QR Code
          </h2>
          <button
            onClick={onClose}
            className="text-secondary-500 hover:text-secondary-700 dark:text-secondary-400 dark:hover:text-secondary-200"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-4 truncate">
          {url}
        </p>

        <div className="flex justify-center mb-6">
          <div className="border border-secondary-200 dark:border-secondary-700 rounded-lg p-4 bg-white">
            {isGenerating ? (
              <div className="w-[300px] h-[300px] flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : qrDataUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={qrDataUrl} alt="QR Code" width={300} height={300} />
            ) : (
              <div className="w-[300px] h-[300px] flex items-center justify-center text-secondary-500">
                Failed to generate QR code
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
              QR Code Color
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {COLOR_PRESETS.map((color) => (
                <button
                  key={color.value}
                  onClick={() => setForegroundColor(color.value)}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    foregroundColor === color.value
                      ? "border-primary-500 scale-110"
                      : "border-secondary-300 dark:border-secondary-600 hover:scale-105"
                  }`}
                  style={{ backgroundColor: color.value }}
                  title={color.name}
                />
              ))}
              <input
                type="color"
                value={foregroundColor}
                onChange={(e) => setForegroundColor(e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border border-secondary-300 dark:border-secondary-600"
                title="Custom color"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
              Background Color
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {BG_PRESETS.map((color) => (
                <button
                  key={color.value}
                  onClick={() => setBackgroundColor(color.value)}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    backgroundColor === color.value
                      ? "border-primary-500 scale-110"
                      : "border-secondary-300 dark:border-secondary-600 hover:scale-105"
                  }`}
                  style={{ backgroundColor: color.value }}
                  title={color.name}
                />
              ))}
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border border-secondary-300 dark:border-secondary-600"
                title="Custom color"
              />
            </div>
          </div>
        </div>

        <canvas ref={canvasRef} className="hidden" />

        <div className="flex gap-3">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Close
          </Button>
          <Button
            variant="primary"
            onClick={handleDownload}
            disabled={!qrDataUrl || isGenerating}
            className="flex-1"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download PNG
          </Button>
        </div>
      </div>
    </div>
  );
}
