/**
 * URL Security Module
 * Provides URL sanitization, validation, and malicious URL detection
 */

/**
 * Known malicious URL patterns and domains
 * This is a basic blocklist - in production, consider using external threat intelligence APIs
 */
const BLOCKED_DOMAIN_PATTERNS = [
  // Common phishing/malware domain patterns
  /^(?:.*\.)?bit\.ly$/i, // Allow bit.ly but could block if needed
  // Suspicious TLDs often used in phishing
  /\.tk$/i,
  /\.ml$/i,
  /\.ga$/i,
  /\.cf$/i,
  /\.gq$/i,
  // IP address URLs (often used for phishing)
  /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,
  // Localhost and private IPs
  /^localhost$/i,
  /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,
  /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,
  /^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/,
  /^192\.168\.\d{1,3}\.\d{1,3}$/,
  /^0\.0\.0\.0$/,
];

/**
 * Known malicious or suspicious URL path patterns
 */
const BLOCKED_PATH_PATTERNS = [
  // Common phishing paths
  /\/\.well-known\/security\.txt$/i, // Often probed
  /\/wp-admin/i,
  /\/wp-login/i,
  /\/administrator/i,
  /\/phpmyadmin/i,
  // Data exfiltration patterns
  /password|passwd|credentials/i,
  /\/\.env/i,
  /\/\.git/i,
  /\/config\.(php|json|yml|yaml)/i,
];

/**
 * Dangerous URL schemes that should be blocked
 */
const BLOCKED_SCHEMES = [
  "javascript:",
  "data:",
  "vbscript:",
  "file:",
  "ftp:",
  "about:",
  "blob:",
];

/**
 * Characters that could be used for URL obfuscation
 */
const SUSPICIOUS_CHARACTERS = [
  "\u0000", // Null byte
  "\u200b", // Zero-width space
  "\u200c", // Zero-width non-joiner
  "\u200d", // Zero-width joiner
  "\u2060", // Word joiner
  "\ufeff", // BOM
  "%00",    // URL-encoded null
  "%0a",    // URL-encoded newline
  "%0d",    // URL-encoded carriage return
];

export interface UrlSecurityResult {
  isValid: boolean;
  isMalicious: boolean;
  sanitizedUrl: string | null;
  threats: string[];
}

/**
 * Sanitizes a URL by removing potentially dangerous characters and normalizing it
 */
export function sanitizeUrl(url: string): string {
  let sanitized = url.trim();

  // Remove invisible/zero-width characters
  for (const char of SUSPICIOUS_CHARACTERS) {
    sanitized = sanitized.split(char).join("");
  }

  // Normalize multiple slashes (except after protocol)
  sanitized = sanitized.replace(/([^:])\/+/g, "$1/");

  // Remove trailing whitespace and control characters
  sanitized = sanitized.replace(/[\x00-\x1f\x7f-\x9f]/g, "");

  return sanitized;
}

/**
 * Validates and checks a URL for security threats
 */
export function validateUrlSecurity(url: string): UrlSecurityResult {
  const threats: string[] = [];
  const sanitizedUrl = sanitizeUrl(url);

  // Check if URL is empty after sanitization
  if (!sanitizedUrl) {
    return {
      isValid: false,
      isMalicious: false,
      sanitizedUrl: null,
      threats: ["URL is empty after sanitization"],
    };
  }

  // Check for blocked schemes
  const lowerUrl = sanitizedUrl.toLowerCase();
  for (const scheme of BLOCKED_SCHEMES) {
    if (lowerUrl.startsWith(scheme)) {
      threats.push(`Blocked URL scheme: ${scheme}`);
      return {
        isValid: false,
        isMalicious: true,
        sanitizedUrl: null,
        threats,
      };
    }
  }

  // Parse URL
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(sanitizedUrl);
  } catch {
    return {
      isValid: false,
      isMalicious: false,
      sanitizedUrl: null,
      threats: ["Invalid URL format"],
    };
  }

  // Only allow http and https
  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    threats.push(`Unsupported protocol: ${parsedUrl.protocol}`);
    return {
      isValid: false,
      isMalicious: true,
      sanitizedUrl: null,
      threats,
    };
  }

  // Check hostname against blocked patterns
  const hostname = parsedUrl.hostname.toLowerCase();
  for (const pattern of BLOCKED_DOMAIN_PATTERNS) {
    if (pattern.test(hostname)) {
      threats.push(`Blocked domain pattern: ${hostname}`);
    }
  }

  // Check path against blocked patterns
  const fullPath = parsedUrl.pathname + parsedUrl.search;
  for (const pattern of BLOCKED_PATH_PATTERNS) {
    if (pattern.test(fullPath)) {
      threats.push(`Suspicious path pattern detected`);
    }
  }

  // Check for Unicode domain spoofing (homograph attacks)
  if (hasHomographCharacters(hostname)) {
    threats.push("Potential homograph attack detected in domain");
  }

  // Check for excessive subdomains (often used in phishing)
  const subdomainCount = hostname.split(".").length - 2; // -2 for domain.tld
  if (subdomainCount > 4) {
    threats.push("Excessive subdomains detected");
  }

  // Check for suspicious query parameters
  if (hasSuspiciousQueryParams(parsedUrl.searchParams)) {
    threats.push("Suspicious query parameters detected");
  }

  const isMalicious = threats.length > 0;

  return {
    isValid: !isMalicious,
    isMalicious,
    sanitizedUrl: isMalicious ? null : sanitizedUrl,
    threats,
  };
}

/**
 * Check for homograph/lookalike Unicode characters in domain
 */
function hasHomographCharacters(hostname: string): boolean {
  // Common lookalike character ranges (Cyrillic, Greek, etc.)
  const homographPattern = /[\u0400-\u04FF\u0370-\u03FF\u2000-\u206F]/;
  return homographPattern.test(hostname);
}

/**
 * Check for suspicious query parameters
 */
function hasSuspiciousQueryParams(params: URLSearchParams): boolean {
  const suspiciousKeys = [
    "redirect",
    "url",
    "next",
    "return",
    "goto",
    "dest",
    "destination",
    "rurl",
    "return_url",
    "redirect_uri",
  ];

  for (const key of suspiciousKeys) {
    const value = params.get(key);
    if (value) {
      // Check if the value looks like a URL (potential open redirect)
      if (value.includes("://") || value.startsWith("//")) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Quick check if URL appears safe (for fast-path validation)
 */
export function isUrlSafe(url: string): boolean {
  const result = validateUrlSecurity(url);
  return result.isValid && !result.isMalicious;
}

/**
 * Get a safe, normalized version of a URL for storage
 * Returns null if the URL is malicious or invalid
 */
export function getSafeUrl(url: string): string | null {
  const result = validateUrlSecurity(url);
  return result.sanitizedUrl;
}
