const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const DEFAULT_LENGTH = 6;

/**
 * Generates a random alphanumeric short code
 * @param length - Length of the code (default: 6)
 * @returns A random alphanumeric string
 */
export function generateShortCode(length: number = DEFAULT_LENGTH): string {
  let result = "";
  const alphabetLength = ALPHABET.length;

  // Use crypto.getRandomValues for better randomness when available
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const randomValues = new Uint32Array(length);
    crypto.getRandomValues(randomValues);
    for (let i = 0; i < length; i++) {
      result += ALPHABET[randomValues[i] % alphabetLength];
    }
  } else {
    // Fallback to Math.random
    for (let i = 0; i < length; i++) {
      result += ALPHABET[Math.floor(Math.random() * alphabetLength)];
    }
  }

  return result;
}

/**
 * Validates a short code format
 * @param code - The code to validate
 * @returns true if valid, false otherwise
 */
export function isValidShortCode(code: string): boolean {
  if (code.length < 3 || code.length > 32) {
    return false;
  }
  return /^[a-zA-Z0-9]+$/.test(code);
}
