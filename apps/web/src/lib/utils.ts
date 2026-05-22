import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { GraveDate } from '@qabrcode/shared';

/** Merge Tailwind classes safely */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Format grave date for display */
export function formatGraveDate(date?: GraveDate, lang: 'en' | 'ur' = 'en'): string {
  if (!date) return lang === 'ur' ? 'نامعلوم' : 'Unknown';
  if (date.displayText) return date.displayText;

  const parts: string[] = [];

  if (date.gregorian) {
    const months = [
      'January','February','March','April','May','June',
      'July','August','September','October','November','December',
    ];
    const g = date.gregorian;
    parts.push(`${g.day} ${months[g.month - 1]} ${g.year}`);
  }

  if (date.hijri) {
    const h = date.hijri;
    const hijriStr = `${h.day} ${h.monthName ?? `Month ${h.month}`} ${h.year} AH`;
    if (parts.length) parts.push(`/ ${hijriStr}`);
    else parts.push(hijriStr);
  }

  const result = parts.join(' ') || 'Unknown';
  return date.isApproximate ? `c. ${result}` : result;
}

/** Calculate years since death */
export function yearsSinceDeath(dateOfDeath?: GraveDate): number | null {
  if (!dateOfDeath?.gregorian?.year) return null;
  return new Date().getFullYear() - dateOfDeath.gregorian.year;
}

/** Format large numbers (e.g., donations) */
export function formatNumber(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return n.toString();
}

/** Format PKR currency */
export function formatPKR(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

/** Truncate text */
export function truncate(text: string, max = 120): string {
  if (text.length <= max) return text;
  return text.substring(0, max).trimEnd() + '…';
}

/** Get initials from name */
export function initials(name: string): string {
  return name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
}

/** Islamic greeting based on time */
export function islamicGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Assalamu Alaikum — Good Morning';
  if (hour < 17) return 'Assalamu Alaikum — Good Afternoon';
  return 'Assalamu Alaikum — Good Evening';
}

/** Get grave profile URL */
export function graveUrl(shortCode: string): string {
  return `/g/${shortCode}`;
}

/** Determine if a year is leap year */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** Debounce helper */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
