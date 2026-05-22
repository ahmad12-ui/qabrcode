// ============================================
// QabrCode - Shared Utilities
// ============================================

/**
 * Generate a random alphanumeric short code for grave URLs
 */
export function generateShortCode(length = 8): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let result = '';
  const array = new Uint8Array(length);
  if (typeof crypto !== 'undefined') {
    crypto.getRandomValues(array);
    for (let i = 0; i < length; i++) {
      result += chars[array[i]! % chars.length];
    }
  } else {
    // Node.js fallback
    for (let i = 0; i < length; i++) {
      result += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return result;
}

/**
 * Format age from dates or raw number
 */
export function formatAge(age?: number): string {
  if (!age && age !== 0) return 'Unknown';
  if (age === 0) return 'Infant';
  if (age === 1) return '1 year';
  return `${age} years`;
}

/**
 * Format a Gregorian date object to display string
 */
export function formatGregorianDate(date?: {
  day: number;
  month: number;
  year: number;
}): string {
  if (!date) return 'Unknown';
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  return `${date.day} ${months[date.month - 1]} ${date.year}`;
}

/**
 * Format Hijri date to display string
 */
export function formatHijriDate(date?: {
  day: number;
  month: number;
  year: number;
  monthName?: string;
}): string {
  if (!date) return 'Unknown';
  const month = date.monthName || `Month ${date.month}`;
  return `${date.day} ${month} ${date.year} AH`;
}

/**
 * Calculate age from birth year to death year
 */
export function calculateAge(birthYear?: number, deathYear?: number): number | undefined {
  if (!birthYear || !deathYear) return undefined;
  return deathYear - birthYear;
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Check if a string is a valid MongoDB ObjectId
 */
export function isValidObjectId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

/**
 * Create grave profile URL from short code
 */
export function getGraveUrl(shortCode: string, baseUrl = 'https://qabrcode.com'): string {
  return `${baseUrl}/g/${shortCode}`;
}

/**
 * Sanitize text for display (XSS prevention)
 */
export function sanitizeText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Generate initials from name
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('');
}

/**
 * Format currency (PKR default)
 */
export function formatCurrency(amount: number, currency = 'PKR'): string {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(amount);
}
