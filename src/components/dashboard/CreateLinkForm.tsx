"use client";

import { useState, useEffect, useCallback, FormEvent } from "react";
import { Button, Input } from "@/components/ui";

interface CreateLinkFormProps {
  onSuccess: () => void;
}

type CodeStatus = "idle" | "checking" | "available" | "taken" | "invalid";

interface ValidationError {
  message: string;
  code: string;
}

export function CreateLinkForm({ onSuccess }: CreateLinkFormProps) {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Custom code validation state
  const [codeStatus, setCodeStatus] = useState<CodeStatus>("idle");
  const [codeError, setCodeError] = useState<ValidationError | null>(null);

  // Validate custom code format locally
  const validateCodeFormat = useCallback((code: string): ValidationError | null => {
    if (!code) return null;

    if (code.length < 3) {
      return {
        message: "Code must be at least 3 characters",
        code: "CODE_TOO_SHORT",
      };
    }

    if (code.length > 32) {
      return {
        message: "Code must be 32 characters or less",
        code: "CODE_TOO_LONG",
      };
    }

    if (!/^[a-zA-Z0-9]+$/.test(code)) {
      return {
        message: "Code must contain only letters and numbers",
        code: "INVALID_CHARACTERS",
      };
    }

    return null;
  }, []);

  // Check availability with debounce
  useEffect(() => {
    if (!customCode) {
      setCodeStatus("idle");
      setCodeError(null);
      return;
    }

    // First validate format locally
    const formatError = validateCodeFormat(customCode);
    if (formatError) {
      setCodeStatus("invalid");
      setCodeError(formatError);
      return;
    }

    // Debounce API call
    setCodeStatus("checking");
    const timeoutId = setTimeout(async () => {
      try {
        const response = await fetch("/api/links/check-code", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: customCode }),
        });

        const data = await response.json();

        if (data.available) {
          setCodeStatus("available");
          setCodeError(null);
        } else {
          setCodeStatus("taken");
          setCodeError({
            message: data.error || "This code is not available",
            code: data.code || "UNAVAILABLE",
          });
        }
      } catch {
        setCodeStatus("invalid");
        setCodeError({
          message: "Unable to check availability",
          code: "CHECK_FAILED",
        });
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [customCode, validateCodeFormat]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    // Prevent submission if custom code is invalid or taken
    if (customCode && (codeStatus === "taken" || codeStatus === "invalid")) {
      setError(codeError?.message || "Please fix the custom code before submitting");
      return;
    }

    // Wait if still checking
    if (customCode && codeStatus === "checking") {
      setError("Please wait while we verify the custom code");
      return;
    }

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
      setCodeStatus("idle");
      setCodeError(null);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create link");
    } finally {
      setLoading(false);
    }
  };

  const getCodeStatusIcon = () => {
    switch (codeStatus) {
      case "checking":
        return (
          <svg
            className="animate-spin h-4 w-4 text-secondary-500"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        );
      case "available":
        return (
          <svg
            className="h-4 w-4 text-success-500"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        );
      case "taken":
      case "invalid":
        return (
          <svg
            className="h-4 w-4 text-error-500"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        );
      default:
        return null;
    }
  };

  const getCodeStatusMessage = () => {
    switch (codeStatus) {
      case "checking":
        return (
          <span className="text-secondary-500 dark:text-secondary-400">
            Checking availability...
          </span>
        );
      case "available":
        return (
          <span className="text-success-600 dark:text-success-400">
            This code is available
          </span>
        );
      case "taken":
      case "invalid":
        return (
          <span className="text-error-600 dark:text-error-400">
            {codeError?.message}
          </span>
        );
      default:
        return (
          <span className="text-secondary-500 dark:text-secondary-400">
            3-32 alphanumeric characters
          </span>
        );
    }
  };

  const getInputClassName = () => {
    if (!customCode) return "";

    switch (codeStatus) {
      case "available":
        return "border-success-500 focus:border-success-500 focus:ring-success-500";
      case "taken":
      case "invalid":
        return "border-error-500 focus:border-error-500 focus:ring-error-500";
      default:
        return "";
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
          <div className="relative">
            <Input
              id="customCode"
              type="text"
              placeholder="my-branded-link"
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value.replace(/[^a-zA-Z0-9]/g, ""))}
              maxLength={32}
              className={getInputClassName()}
            />
            {customCode && (
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                {getCodeStatusIcon()}
              </div>
            )}
          </div>
          <p className="mt-1 text-xs">
            {getCodeStatusMessage()}
          </p>
        </div>
      )}

      {error && (
        <div className="p-3 bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-lg">
          <p className="text-sm text-error-600 dark:text-error-400">{error}</p>
        </div>
      )}

      <Button
        type="submit"
        disabled={loading || (customCode !== "" && codeStatus !== "available" && codeStatus !== "idle")}
        className="w-full"
      >
        {loading ? "Creating..." : "Create Link"}
      </Button>
    </form>
  );
}
