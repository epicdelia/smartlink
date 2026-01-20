/**
 * CORS Configuration
 * Provides consistent CORS headers for API routes
 */

import { NextResponse } from "next/server";

/**
 * Allowed origins for CORS
 * In production, replace with your actual domains
 */
const ALLOWED_ORIGINS = [
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
  // Add additional allowed origins here
  // "https://your-domain.com",
  // "https://www.your-domain.com",
];

/**
 * Check if the origin is in the allowed list
 */
export function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return false;

  // In development, allow localhost origins
  if (process.env.NODE_ENV === "development") {
    if (origin.startsWith("http://localhost:")) return true;
    if (origin.startsWith("http://127.0.0.1:")) return true;
  }

  return ALLOWED_ORIGINS.includes(origin);
}

/**
 * Get CORS headers for a request
 */
export function getCorsHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With",
    "Access-Control-Max-Age": "86400", // 24 hours
    "Access-Control-Allow-Credentials": "true",
  };

  // Set origin dynamically based on the request
  if (origin && isAllowedOrigin(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  } else if (process.env.NODE_ENV === "development") {
    // In development, allow the request origin
    headers["Access-Control-Allow-Origin"] = origin || "*";
  }

  return headers;
}

/**
 * Create a CORS-enabled response
 */
export function corsResponse<T>(
  data: T,
  origin: string | null,
  init?: ResponseInit
): NextResponse<T> {
  const response = NextResponse.json(data, init);

  const corsHeaders = getCorsHeaders(origin);
  for (const [key, value] of Object.entries(corsHeaders)) {
    response.headers.set(key, value);
  }

  return response;
}

/**
 * Handle CORS preflight (OPTIONS) request
 */
export function handleCorsPreflightRequest(origin: string | null): NextResponse {
  const corsHeaders = getCorsHeaders(origin);

  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

/**
 * Add CORS headers to an existing response
 */
export function addCorsHeaders(
  response: NextResponse,
  origin: string | null
): NextResponse {
  const corsHeaders = getCorsHeaders(origin);
  for (const [key, value] of Object.entries(corsHeaders)) {
    response.headers.set(key, value);
  }
  return response;
}
